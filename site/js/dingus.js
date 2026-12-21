/* The Textile dingus: Dean's "Text to HTML" form, working again in the browser.
   build.py leaves a .textile-dingus box where his form was, with any sample text. */
document.addEventListener("DOMContentLoaded", function () {
  Array.prototype.forEach.call(document.querySelectorAll(".textile-dingus"), function (box) {
    var sample = box.getAttribute("data-sample") || "";
    box.innerHTML =
      '<textarea class="dingus-in" rows="12" aria-label="Textile input"></textarea>' +
      '<p><button type="button">Text to HTML &#8595;</button></p>' +
      '<textarea class="dingus-out" rows="12" readonly aria-label="HTML output"></textarea>' +
      '<div class="dingus-preview" aria-label="Preview"></div>';
    var input = box.querySelector(".dingus-in"), output = box.querySelector(".dingus-out"),
        preview = box.querySelector(".dingus-preview");
    input.value = sample;
    function run() {
      var out = window.textile ? window.textile(input.value) : "";
      output.value = out;
      preview.innerHTML = out;  // The reader's own text, shown only to the reader
      // Dean's samples use root paths such as /common/textist.gif; the archive keeps those under media/
      Array.prototype.forEach.call(preview.querySelectorAll('img[src^="/"]'), function (img) {
        img.setAttribute("src", (window.TEXTISM_ROOT || "") + "media" + img.getAttribute("src"));
      });
    }
    box.querySelector("button").addEventListener("click", run);
    if (sample) run();
  });
});
