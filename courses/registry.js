(function () {
  "use strict";

  // Register every course installed in this branch.
  // Future topic branches can add their own folder under `courses/<slug>/`
  // and register it here cleanly with minimal merge footprint.
  if (window.Biblioteca.JAVA_SPRING_COURSE) {
    window.Biblioteca.registerCourse(window.Biblioteca.JAVA_SPRING_COURSE);
  }
})();
