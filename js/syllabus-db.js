window.BDH_SUBJECTS_DB = window.BDH_SUBJECTS_DB || {};
window.BDH_UNITS_DB = window.BDH_UNITS_DB || {};
window.BDH_TOPIC_TREE = window.BDH_TOPIC_TREE || {};

(function () {
  var b = 'Mechanical';
  try {
    var s = JSON.parse(localStorage.getItem('bdh_session') || 'null');
    if (s && s.branch) b = s.branch;
  } catch (e) {}
  var map = {
    'Mechanical': 'js/syllabus-mech.js',
    'Civil': 'js/syllabus-civil.js',
    'CSE': 'js/syllabus-cse.js',
    'Electrical': 'js/syllabus-ee.js',
    'Electronics': 'js/syllabus-ece.js'
  };
  var src = map[b] || 'js/syllabus-mech.js';
  document.write('<script src="' + src + '?v=1"><\/script>');
})();
