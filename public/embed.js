(function () {
  var currentScript = document.currentScript;
  if (!currentScript) return;

  var origin = currentScript.getAttribute("data-origin");
  if (!origin) {
    try {
      origin = new URL(currentScript.src).origin;
    } catch (e) {
      origin = "https://credex-token-lens.vercel.app";
    }
  }

  var iframe = document.createElement("iframe");
  iframe.src = origin.replace(/\/$/, "") + "/embed";
  iframe.title = "TokenLens LLM Cost Estimator";
  iframe.style.width = "100%";
  iframe.style.maxWidth = "560px";
  iframe.style.height = "360px";
  iframe.style.border = "1px solid #dce5e1";
  iframe.style.borderRadius = "14px";
  iframe.style.display = "block";
  iframe.loading = "lazy";

  currentScript.parentNode.insertBefore(iframe, currentScript.nextSibling);
})();
