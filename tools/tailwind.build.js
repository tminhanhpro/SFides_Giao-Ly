const base = require('../src/renderer/css/tailwind.config.js');
module.exports = { ...base, content: ['./src/renderer/**/*.{html,js}', '!./src/renderer/vendor/**'] };
