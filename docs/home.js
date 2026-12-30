//エラーメッセージを表示する関数
const errorMsgs = document.getElementById("error-msgs");
const errorMsg = document.createElement("li");

function stdErrorout(s){
    errorMsgs.textContent = "";
    errorMsg.textContent = s;
    errorMsg.className = "error-msgs";
    errorMsgs.appendChild(errorMsg);
    errorMsg.scrollIntoView({behavior: "smooth", block: "center"});
    return;
}

export { stdErrorout }