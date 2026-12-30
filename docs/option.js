import { SECTION_ID, QUIZ_PAGE_ID, QUIZ_TYPE, QUIZ_MODE } from "./const.js";
import { stdErrorout } from "./home.js";
import { appState } from "./state.js";
import { showPage, DOM } from "./ui.js";
import { createOrder, nextQuestion, quizState } from "./quiz.js";
import { rangeManager } from "./range.js";

const getEl = (id) => document.getElementById(id)

const optionElements = {
    shuffle : getEl("cb-shuffle"),
    includeRelation : getEl("cb-include-relation"),
    includeAllSynonym : getEl("cb-include-all-synonym"),
    modern2ancient : getEl("cb-gendaigo-to-kogo"),
    exceptKnown : getEl("cb-except-known"),
    showMeaningFirst : getEl("cb-show-meaning-first"),
    normal : {
        fourOption : getEl("cb-four-option"),
        typing : getEl("cb-typing")
    },
    fill : {
        fourOption : getEl("cb-fill-four-option"),
        typing : getEl("cb-fill-typing")
    },
    highlight : getEl("cb-fill-highlight"),
    hideOption : getEl("cb-hide-option")
}
const quizConfig = document.getElementById("quiz-config");
quizConfig.addEventListener("change", (e) => {
    const item = e.target.closest("input[type='checkbox']");
    if(!item || !quizConfig.contains(item))return;

    const group = item.dataset.group;
    if(group !== "fill") return;
    const isChecked = item.checked
    if(isChecked)optionElements.highlight.disabled = false;
    else if(
        !optionElements.fill.fourOption.checked && 
        !optionElements.fill.typing.checked
    ) optionElements.highlight.disabled = true;
    
})

class Option{
    constructor(){
        this.shuffle = optionElements.shuffle.checked;
        this.includeRelation = optionElements.includeRelation.checked;
        this.includeAllSynonym = optionElements.includeAllSynonym.checked;
        this.modern2ancient = optionElements.modern2ancient.checked;
        this.exceptKnown = optionElements.exceptKnown.checked;
        this.showMeaningFirst = optionElements.showMeaningFirst.checked;
        this.normal = {
            fourOption : optionElements.normal.fourOption.checked,
            typing : optionElements.normal.typing.checked
        }
        this.fill = {
            fourOption : optionElements.fill.fourOption.checked,
            typing : optionElements.fill.typing.checked
        },
        this.highlight = optionElements.highlight.checked;
        this.hideOption = optionElements.hideOption.checked;
    }
    validate(){
        let flag = false;
        ['normal', 'fill'].forEach((type) => {
            Object.keys(this[type]).forEach((mode) => {
                if(this[type][mode]) flag = true;
            });
        });
        return flag;
    }
}
import { renderer } from "./ui.js";
document.getElementById("start-btn-quiz").addEventListener("click", () => {
    const option = new Option();
    if(!option.validate()){
        stdErrorout("出題形式を一つ以上選んでください。");
        return;
    }
    appState.option = option;
    if(option.hideOption) {
        DOM.quizHideOption.checked = true;
        DOM.hider.classList.remove("hidden");
    }
    if(option.highlight){
        DOM.quizHighlight.checked = true;
    }
    //const range = getRange()
    const range = [[rangeManager.min, rangeManager.max]];
    createOrder(option, range);
    nextQuestion()
    console.log(appState.option);
})
DOM.RestartBtnQuiz.addEventListener("click" ,() => {
    if(quizState.current >= quizState.numOfQuestion) return;
    nextQuestion()
})
