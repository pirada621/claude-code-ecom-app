export const THEME_STORAGE_KEY = "theme";

// Runs in <head> before the first paint, so a dark page never flashes light.
// A saved choice wins; without one the page follows the OS, including live changes.
export const themeScript = `(function(){
var q=window.matchMedia("(prefers-color-scheme: dark)");
function apply(){
var t=null;
try{t=localStorage.getItem("${THEME_STORAGE_KEY}")}catch(e){}
document.documentElement.classList.toggle("dark",t?t==="dark":q.matches);
}
apply();
q.addEventListener("change",apply);
window.addEventListener("storage",apply);
})()`;
