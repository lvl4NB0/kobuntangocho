import { SECTION_ID, QUIZ_PAGE_ID } from "./const.js";
import { DOM, showPage } from "./ui.js";
import { rangeManager } from "./range.js";
import { dictionaryBuild, appState } from "./state.js";

import { createOrder } from "./quiz.js";
import { stdErrorout } from "./home.js";
import { convertNumber } from "./utils.js";
import { QUIZ_TYPE } from "./const.js";

//jsonファイルから単語データを読み込む
fetch("./words.json")
    .then(res => res.json())
    .then(data => {
        appState.words = data;
        //console.log(appState.words)
        appState.NUMBER_OF_WORDS = appState.words.length;
        const id = appState.words.flatMap( e => e.id);
        if(new Set(id).size !== id.length)alert("単語帳データに誤りがあります。");
        dictionaryBuild();
        /*console.log(
            appState.wordIndex.number,
            appState.optionPool.normal, 
            appState.optionPool.fill.ancient, 
            appState.wordsPool, 
            appState.optionPool.fill.modern
        );*/
        rangeManager.set(297,297);
        showPage(SECTION_ID.HOME);
    }).catch((e) =>  {
        //alert("単語データが読み込めませんでした。ページを更新してください。")
        console.error(e);
});

DOM.homeButton.addEventListener("click", () => {
    showPage(SECTION_ID.HOME);
})