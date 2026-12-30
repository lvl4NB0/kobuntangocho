import { appState } from "./state.js";
import { PHASE_LIST, QUIZ_PAGE_ID, QUIZ_TYPE, SECTION_ID } from "./const.js";
import { shuffleInPlace } from "./utils.js";

const quizState = {
    current : 0,
    range : [1,4],
    phase : PHASE_LIST.wait,
    orders : [],
    numOfQuestion : 0,
    streak : 0,
    maxStreak: 0,
    numOfCorrectAnswer : 0,
    numOfWrongAnswer : 0
}
/* メモ
mode = QUIZ_TYPE
*/
function resetQuizState(){
    quizState.current = 0;
    quizState.range = [];
    quizState.phase = PHASE_LIST.wait;
    quizState.orders = [];
    quizState.numOfQuestion = 0;
    quizState.streak = 0;
    quizState.maxStreak = 0;
    quizState.numOfCorrectAnswer = 0;
    quizState.numOfQuestion = 0;
}
function generateQuestion(mode, id, modern2ancient){
    const word = appState.wordIndex.id.get(id);
    if(mode === QUIZ_TYPE.FILL){
        const exampleSentences = word.exampleSentences;
        if(exampleSentences.length === 0) return["","","",""];
        const index = Math.floor(Math.random() * exampleSentences.length);
        let i=1;
        let s = !modern2ancient ? exampleSentences[index].translation : exampleSentences[index].originalText;
        while(true){
            if(!s.includes("\"")) break;
            s = s.replace(/\".*?\"/, ` (${i}) `)
            i++;
        }
        const [question, blank, correct] = !modern2ancient ? 
            [
                exampleSentences[index].originalText, 
                s,
                exampleSentences[index].translationBlanks
            ]:
            [
                exampleSentences[index].translation, 
                s,
                exampleSentences[index].blanks
            ]
            console.log(correct)
        const explanation = exampleSentences[index].explanation != "" ? exampleSentences[index].explanation : "なし";
        return [question, blank, correct, explanation];
    }
    else if(mode === QUIZ_TYPE.NORMAL){
        const meanings = word.meanings
        const [question, blank, correct] = !modern2ancient ?
            [word.word, "", meanings.flatMap(e => e.acceptedAnswers)]:
            [meanings.text, "", [...word.word.split("・"), ...word.reading.split("・")]]
            console.log(correct);
        const explanation = word.tips != "" ? word.tips : "なし"
        return [question, blank, correct, explanation];
    }
}
function createIDList(
    ranges, 
    shouldIncludeRelation, 
    shouldShuffle,
    shouldIncludeAllSynonym
    ){

    const ordersID = []
    ranges.forEach( r => {
        const rangeMin = r[0];
        const rangeMax = r[1];
        for(let i = rangeMin; i <= rangeMax; i++){
            const word = appState.wordIndex.number.get(i);
            const relatedWords = []
            appState.wordIndex.id.get(word.id).relatedWords.forEach( id => {
                relatedWords.push(appState.wordIndex.id.get(id));
            });
            // 関連語がなければ終了
            if(relatedWords.length === 0){
                ordersID.push(word.id);
                continue;
            }
            // 関連語があり、関連語を出題しない場合
            // このとき、同義語から一つ選ぶ
            if(!shouldIncludeRelation){
                const synonyms = relatedWords
                    .filter( 
                        item => item.variant === "synonym"
                    ).flatMap(item => item.id);
                synonyms.push(word.id);
                const index = Math.floor(Math.random()*synonyms.length)
                ordersID.push(synonyms[index])
                continue;
            }
            // 関連語があり、同義語を一つだけ出題する場合
            if(!shouldIncludeAllSynonym){    
                const synonyms = relatedWords
                    .filter( 
                        item => item.variant === "synonym"
                    ).flatMap(item => item.id);
                synonyms.push(word.id);
                const index = Math.floor(Math.random()*synonyms.length)
                ordersID.push(
                    synonyms[index], 
                    ...relatedWords
                        .filter(
                            item => item.variant != "synonym")
                            .flatMap(item => item.id)
                
                        )
            }
            // 関連語があり、同義語をすべて出題する場合
            else{
                ordersID.push(
                    word.id,
                    ...relatedWords.flatMap( item => item.id)
                )
            }
            
        }
        
    });
    if(shouldShuffle) shuffleInPlace(ordersID);
    return ordersID;
}

function createOrder(option, range){
    resetQuizState();

    const idList = createIDList(
        range,
        option.includeRelation,
        option.shuffle,
        option.includeAllSynonym
    )
    const types = [];
    ['normal', 'fill'].forEach((type) => {
        Object.keys(option[type]).forEach((mode) => {
            if(option[type][mode]) types.push({"mode" : mode, "type": type});
        });
    });
    types.forEach(item => {
        idList.forEach( id => {
            const direction = option.modern2ancient;
            const [question, blank, correct, explanation] = 
                generateQuestion(
                    item.type, 
                    id, 
                    direction
                )
            if([question, blank, correct, explanation].every(v => v === "")) return;
            quizState.orders.push(new Question(
                id, 
                question, 
                blank, 
                correct, 
                direction, 
                item.type, 
                item.mode,
                explanation
            ))
        })
    })

    quizState.numOfQuestion = quizState.orders.length
}
function answerCheck(answer){
    const cur = quizState.current;
    const question = quizState.orders[cur]
    const correct = question.correct
    return [ correct.join("、"), question.explanation, correct.includes(answer)]
}
class Question{
    constructor(id, question, blank, correct, modern2ancient, type, mode, explanation){
        this.id = id,
        this.question = question,
        this.blank = blank,
        this.correct = correct,
        this.modern2ancient = modern2ancient
        this.type = type,
        this.mode = mode
        this.explanation = explanation
    }
}

class History{
    constructor(question, userAnswer, isCorrect, mode, modern2ancient){
        this.wordID = question.wordID;
        this.question = question.question;
        this.blank = question.blank;
        this.correct = question.correct;
        this.userAnswer = userAnswer;
        this.isCorrect = isCorrect;
        this.mode = mode;
        this.modern2ancient = modern2ancient
    }
}
import { renderer, showPage, DOM } from "./ui.js";
import { QUIZ_MODE } from "./const.js";
function nextQuestion(){
    quizState.phase = PHASE_LIST.wait;
    DOM.answerResult.classList.remove("show");
    if(quizState.current >= quizState.numOfQuestion){
        resetQuizState();
        showPage(SECTION_ID.HOME);
    }
    renderer.quiz.renderQuestionOption();
    renderer.quiz.renderProgressBar();
    renderer.quiz.changeExplanation(false)
    const question = quizState.orders[quizState.current]
    renderer.quiz.setQuestion(question.type, question.question, question.blank)
    if(question.mode === QUIZ_MODE.FOUR_OPTION){
        showPage(QUIZ_PAGE_ID.FOUR_OPTION);
        renderer.quiz.setFourOption(["a","b","c","d"]);
    }
    if(question.mode === QUIZ_MODE.TYPING){
        DOM.answerTyping.value = "";
        showPage(QUIZ_PAGE_ID.TYPING);
    }
    renderer.quiz.changeFourOptionDisabled(false);
    renderer.quiz.changeTypingFieldDisabled(false);
}
function answer(answer){
    if(quizState.phase != PHASE_LIST.wait) return;
    quizState.phase = PHASE_LIST.answerCheck;
    const userAnswer = answer;
    const [correct, explanation, isCorrect] = answerCheck(userAnswer);
    let correctText = correct;
    console.log(correct);
    if(quizState.orders[quizState.current].type === QUIZ_TYPE.FILL){
        const texts = []
        for(let i=0; i<correct.length; i++){
            texts.push(`空欄${i+1}: ${correct[i].acceptedAnswers.join("、")}`);
        }
        correctText = texts.join(" ");
    }
    renderer.quiz.changeExplanation(true, correctText, explanation);
    renderer.quiz.changeFourOptionDisabled(true);
    renderer.quiz.changeTypingFieldDisabled(true);
    quizState.current++;
    renderer.quiz.showAnswerResult(isCorrect);
    if(isCorrect){
        quizState.streak++;
        if(quizState.streak > quizState.maxStreak) quizState.maxStreak = quizState.streak;
        quizState.numOfCorrectAnswer++;
    }else{
        quizState.streak = 0;
    }
}
export{ createOrder, quizState, answerCheck, answer, nextQuestion }