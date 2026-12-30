import { stdErrorout } from "./home.js";
import { appState } from "./state.js";
import { DOM, renderer } from "./ui.js";
import { convertNumber } from "./utils.js";

class RangeManager{
    #min; #max;
    constructor(){
        [this.#min, this.#max] = [0,0];
    }
    get min(){
        return this.#min;
    }
    get max(){
        return this.#max;
    }
    get minmax(){
        return [this.#min, this.#max];
    }
    read(){
        const max = DOM.rangeMax.value;
        const min = DOM.rangeMin.value;
        return [min, max]
    }

    set(min, max){
        DOM.rangeMin.value = min;
        DOM.rangeMax.value = max;
        this.#min = min;
        this.#max = max;
        renderer.home.setWord(convertNumber(min).word, convertNumber(max).word);
    }
    reset(){
        DOM.rangeMin.value = "";
        DOM.rangeMax.value = "";
        renderer.home.setWord("", "")
    }
    lock(){
        this.reset();
        DOM.rangeMax.classList.add("locked");
        DOM.rangeMin.classList.add("locked");
    }
    unlock(){
        DOM.rangeMax.classList.remove("locked");
        DOM.rangeMin.classList.remove("locked");
    }
}
const rangeManager = new RangeManager();


const isPositiveInt = (n) => Number.isInteger(n) && n > 0;

function fixRange(){
    let [min, max] = rangeManager.read();
    console.log(min,max);
    if(min === "" || max === "") return;
    min = Number(min);
    max = Number(max);
    if(min == NaN || max == NaN){
        stdErrorout("整数で入力してください。");
        rangeManager.reset();
        return;
    }
    if(!isPositiveInt(min) || !isPositiveInt(max) ){
        stdErrorout("範囲内の正の整数を入力してください。");
        rangeManager.reset();
        return;
    }
    if(max < min) [min, max] = [max, min];
    if(max > 379) max = 379;
    if(min < 0) min = 1; // 一応
    rangeManager.set(min,max);
}

document.querySelectorAll(".range-input").forEach( e => {
    e.addEventListener("change", fixRange);
});

export{ rangeManager };