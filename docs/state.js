
const appState = {
    range : [[0,0]],
    words : [],
    wordIndex : {
        id : [],
        number : []
    },
    NUMBER_OF_WORDS : 0,
    optionPool : {
        normal : [],
        fill : {
            ancient: [],
            modern : []
        }
    },
    wordsPool : []
}

function dictionaryBuild(){
    // id -> obj
    appState.wordIndex.id = new Map(
        appState.words.map(w => [w.id, w])
    );
    // number -> obj(first)
    appState.wordIndex.number = new Map(
        appState.words
            .filter(item => item.variant === "A" || item.variant === null)
            .map(w => [w.number, w])
    );
    // 四択問題のダミー選択肢生成用のプール
    // 意味問題の古語
    appState.optionPool.normal = [...new Set(
        appState.words
        .flatMap((item) => item.meanings)
        .flatMap((meaning) => meaning.acceptedAnswers)
        .filter((answer) => answer && answer.trim() !== "")
    )];
    // 穴埋め問題の古語
    appState.optionPool.fill.ancient = [...new Set(
        appState.words
        .flatMap((item) => item.exampleSentences)
        .flatMap((ex) => ex.blanks)
        .flatMap((blank) => blank.acceptedAnswers)
        .filter((answer) => answer && answer.trim() !== "" && answer.trim() !== "お")
    )];
    // 意味問題の現代語
    appState.wordsPool = [...new Set(appState.words
        .flatMap((item) => item.word)
    )];
    // 穴埋め問題の現代語
    appState.optionPool.fill.modern = [...new Set(
        appState.words
        .flatMap((item) => item.exampleSentences)
        .flatMap((ex) => ex.translationBlanks)
        .flatMap((blank) => blank.acceptedAnswers)
        .filter((answer) => answer && answer.trim() !== "" && answer.trim() !== "お")
    )];
}

export { appState, dictionaryBuild}