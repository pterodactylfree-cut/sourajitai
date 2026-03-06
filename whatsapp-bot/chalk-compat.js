// Chalk v4 compatibility wrapper for chalk v5
const chalk = require('chalk');

// In chalk v5, colors are direct functions, not methods
// This wrapper makes it compatible with v4 syntax
const chalkCompat = new Proxy(chalk, {
  get(target, prop) {
    if (typeof target[prop] === 'function') {
      return target[prop];
    }
    // For unknown properties, return a function that returns the text as-is
    return (text) => text;
  }
});

module.exports = chalkCompat;
