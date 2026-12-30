const DOM = {
    homeButton : document.getElementById("homebutton"),
    rangeMin : document.getElementById("range-min"),
    rangeMax : document.getElementById("range-max"),
    startWord : document.getElementById("start-word"),
    endWord : document.getElementById("end-word"),
    question : document.getElementById("question"),
    blank : document.getElementById("blank"),
    result : document.getElementById("result"),
    questionExplanation : document.getElementById("question-explanation"),
    correct : document.getElementById("correct"),
    quizHistoryOverlay : document.getElementById("quiz-history-overlay"),
    quizHistoryOverlayInner : document.getElementById("quiz-history-overlay-inner"),
    hider : document.getElementById("hider"),
    quizHistory : document.getElementById("quiz-history"),
    quizHighlight : document.getElementById("quiz-highlight"),
    quizHideOption : document.getElementById("quiz-hide-option"),
    progressBar : document.getElementById("progress-bar"),
    progressBarNum : document.getElementById("progress-bar-num"),
    fourOption : document.getElementById("four-option"),
    questionNext : document.getElementById("question-next"),
    answerResult : document.getElementById("answerResult"),
    questionCheck : document.getElementById("question-check"),
    answerTyping : document.getElementById("answer-typing"),
    typing : document.getElementById("typing"),
    RestartBtnQuiz : document.getElementById("restart-btn-quiz"),
};

import { SECTION_ID, QUIZ_PAGE_ID, QUIZ_TYPE, PHASE_LIST, QUIZ_MODE } from "./const.js";
const pageIDs = []
Object.values(SECTION_ID).forEach((item) => {
    if(typeof item === "string"){
        pageIDs.push(item);
    }
    else{
        console.error("Invalid structure : SECTION_ID")
    }
});
const quizPage = []
Object.values(QUIZ_PAGE_ID).forEach((item) => {
    if(typeof item === "string"){
        quizPage.push(item);
    }
    else{
        console.error("Invalid structure : SECTION_ID")
    }
});
function showPage(id){
    if(id === SECTION_ID.QUIZ) throw new TypeError(
        "quiz sectionではQUIZ_PAGE_IDから指定してください。"
    )
    const isQuizSection = quizPage.includes(id);
    const section = isQuizSection ? SECTION_ID.QUIZ : id;
    pageIDs.forEach( name => {
        const e = document.getElementById(name)
        if(name === section) e.classList.remove("hidden");
        else e.classList.add("hidden");
    })
    if(id === SECTION_ID.HOME){
        if(quizState.current < quizState.numOfQuestion && quizState.current != 0) DOM.RestartBtnQuiz.classList.remove("hidden");
        else DOM.RestartBtnQuiz.classList.add("hidden");
    }
    if(isQuizSection){
        quizPage.forEach( name => {
            const e = document.getElementById(name)
            if(name === id) e.classList.remove("hidden");
            else e.classList.add("hidden");
        })
    }
}

const fourOption = [];
for(let i=1; i<5; i++){
    fourOption.push(document.getElementById(`opt${i}`))
}
import { quizState, answerCheck, answer } from "./quiz.js";
const renderer = {
    home : {
        setWord : (former, later) => {
            DOM.startWord.textContent = former.slice(0, 7);
            DOM.endWord.textContent = later.slice(0, 7);
        }
    },
    quiz : {
        setQuestion : (type, question, blank = "") => {
            DOM.question.textContent = question;
            DOM.question.dataset.sentence = question;
            if(type === QUIZ_TYPE.NORMAL){
                DOM.blank.classList.add("hidden");
                return;
            }
            if(blank === "") throw new Error("specified type is FILL, but blank is empty")
            DOM.blank.textContent = blank;
            DOM.blank.dataset.sentence = blank;
            DOM.blank.classList.remove("hidden");
        },
        setFourOption : (option) => {
            if(option.length != 4) throw new TypeError("invalid input : option.length is not 4");
            for(let i=0; i<4; i++){
                fourOption[i].textContent = option[i];
                fourOption[i].dataset.word = option[i];
            }
        },
        changeExplanation : ( shouldShow, correct="", explanation="" ) => {
            DOM.result.classList.toggle("hidden", !shouldShow);
            if(!shouldShow) return;
            if(correct === "" || explanation === "")throw new Error("invalid input : sentences is empty")
            DOM.correct.textContent = correct;
            DOM.correct.scrollIntoView({behavior: "smooth", block: "center"})
            DOM.questionExplanation.textContent = explanation;
        },
        renderHistory : (history) => {
        /** @param history 
         *  required properties: blank,question,userAnswer,correct,type
         *  extra properties: question
         */
            DOM.quizHistoryOverlay.classList.add("overlay_on");
            DOM.quizHistoryOverlay.addEventListener("click", () => {
                DOM.quizHistoryOverlay.classList.remove("overlay_on")
            },{once: true});
            DOM.quizHistoryOverlayInner.innerHTML = "";
            let id = 1;
            history.forEach(item => {
                const card = document.createElement("div");
                card.classList.add("history-card");

                const number = document.createElement("div");
                number.classList.add("H");
                number.textContent = `${id}問目：`;
                id++;

                const question = document.createElement("div");
                question.classList.add("history-question");
                question.textContent = item.question;

                const answer = document.createElement("div");
                answer.classList.add("history-answer");
                answer.textContent = `あなた: ${item.userAnswer}`;

                const correct = document.createElement("div");
                correct.classList.add("history-correct");
                correct.textContent = `正解: ${item.correct}`;

                const result = document.createElement("div");
                result.classList.add("history-result");
                result.textContent = item.isCorrect ? "正解" : "不正解";
                result.classList.add(item.isCorrect ? "ok" : "ng");

                if(item.type === QUIZ_TYPE.FILL){
                    const blank = document.createElement("div");
                    blank.classList.add("history-question");
                    blank.textContent = item.blank;

                    card.append(number, blank, question, answer, correct, result);
                }
                else card.append(number, question, answer, correct, result);

                DOM.quizHistoryOverlayInner.appendChild(card);

                document.getElementById("correct-answers-num").textContent = quizState.numOfCorrectAnswer;
                document.getElementById("answers-num").textContent = quizState.numOfQuestion;
                document.getElementById("consecutive-correct-answers-num").textContent = quizState.streak;
            });
        },
        toggleHider : ( shouldHide ) => {
            DOM.hider.classList.toggle("hidden", !shouldHide);
        },
        renderProgressBar: () => {
            const cur = quizState.current;
            const max = quizState.numOfQuestion;
            DOM.progressBarNum.textContent = `${cur}/${max}`
            DOM.progressBar.style.width = `${cur/max*100}%`
        },
        changeFourOptionDisabled : (shouldDisable) => {
            document.querySelectorAll(".four-option").forEach( e => {
                e.disabled = shouldDisable;
            })
        },
        changeTypingFieldDisabled : (shouldDisable) => {
            DOM.typing.childNodes.forEach(e => {
                e.disabled = shouldDisable;
            })
        },
        showAnswerResult : (isCorrect) => {
            DOM.answerResult.className = isCorrect ? "correct" : "incorrect";

            DOM.answerResult.innerHTML = `
                <div class="mark">${isCorrect ? "〇" : "×"}</div>
                <div class="message">${isCorrect ? "正解！" : "不正解..."}</div>
            `;

            DOM.answerResult.classList.remove("show");
            void DOM.answerResult.offsetWidth;

            DOM.answerResult.classList.add("show");
        },
        renderQuestionOption : () => {
            const cur = quizState.current;
            const [type, mode] = [quizState.orders[cur].type, quizState.orders[cur].mode];
            DOM.quizHighlight.parentElement.parentElement.classList.toggle("hidden", type !== QUIZ_TYPE.FILL);
            DOM.quizHideOption.parentElement.parentElement.classList.toggle("hidden", mode !== QUIZ_MODE.FOUR_OPTION);
            console.log(type !== QUIZ_TYPE.FILL, mode !== QUIZ_MODE.FOUR_OPTION);
        }
    }
}
const historyMock = [
    {
        question : "question desu1",
        blank : "blank desu1",
        userAnswer : "userAnswer desu1",
        correct : "correct desu1",
        isCorrect : true,
        type : QUIZ_TYPE.FILL
    },
    {
        question : "question desu2",
        blank : "blank desu2",
        userAnswer : "userAnswer desu2",
        correct : "correct desu2",
        isCorrect : false,
        type : QUIZ_TYPE.NORMAL
    },
    {
        question : "question desu3",
        blank : "blank desu3",
        userAnswer : "userAnswer desu3",
        correct : "correct desu3",
        isCorrect : true,
        type : QUIZ_TYPE.FILL
    },
    {
        question : "question desu3",
        blank : "blank desu3",
        userAnswer : "userAnswer desu3",
        correct : "correct desu3",
        isCorrect : true,
        type : QUIZ_TYPE.FILL
    },
    {
        question : "question desu3",
        blank : "blank desu3",
        userAnswer : "userAnswer desu3",
        correct : "correct desu3",
        isCorrect : true,
        type : QUIZ_TYPE.FILL
    },
    {
        question : "question desu3",
        blank : "blank desu3",
        userAnswer : "userAnswer desu3",
        correct : "correct desu3",
        isCorrect : true,
        type : QUIZ_TYPE.FILL
    },
    {
        question : "question desu3",
        blank : "blank desu3",
        userAnswer : "userAnswer desu3",
        correct : "correct desu3",
        isCorrect : true,
        type : QUIZ_TYPE.FILL
    },
    {
        question : "question desu3",
        blank : "blank desu3",
        userAnswer : "userAnswer desu3",
        correct : "correct desu3",
        isCorrect : true,
        type : QUIZ_TYPE.FILL
    },
]
DOM.hider.addEventListener("click",() => {DOM.hider.classList.add("hidden");})
function stopbub(event){
    event.stopPropagation();
}
DOM.quizHistory.addEventListener("click", () => {renderer.quiz.renderHistory(historyMock)})
DOM.quizHistoryOverlayInner.addEventListener('click', stopbub);
DOM.quizHideOption.addEventListener("change", (e) => {renderer.quiz.toggleHider(e.target.checked)})
import { nextQuestion } from "./quiz.js";
DOM.fourOption.addEventListener("click", (e) => {
    const item = e.target.closest(".four-option");
    if(!item || !DOM.fourOption.contains(item))return;
    console.log(item);
    answer(item.dataset.word);
})
DOM.questionNext.addEventListener("click", nextQuestion);
DOM.questionCheck.addEventListener("click", () => {answer(DOM.answerTyping.value)});
DOM.answerTyping.addEventListener("keydown", (e) => {
    if (e.key !== "Enter" || e.shiftKey) return;
    if (e.isComposing || e.keyCode === 229) return;
    answer(DOM.answerTyping.value)
})
DOM.quizHighlight.addEventListener("change", (e) => {
    const cur = quizState.phase !== PHASE_LIST.wait ? quizState.current-1 : quizState.current;
    const question = quizState.orders[cur].question;
    if(!e.target.checked){
        DOM.question.textContent = question.replaceAll("\"", "");
    }else{
        DOM.question.textContent = question;
    }
})
export { DOM, showPage, renderer };