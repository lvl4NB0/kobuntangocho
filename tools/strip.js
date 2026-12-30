const input = document.getElementById("input-box");
const output = document.getElementById("output");

function strip(){
    const v = input.value;
    const m = v
        .replace(/\s+/g, "")
        .replaceAll("(", "（")
        .replaceAll(")", "）")
        .replaceAll("=", "＝")
        .replaceAll("?", "？")
        .replaceAll("!", "！");
    output.value = m;
}

input.addEventListener("change", strip);