// Runs against the installed tarball. Keep this ES5, so it can parse on old Node.
var assert = require('assert');
var fs = require('fs');
var path = require('path');

// Every file named by the package's entry points has to be in the tarball.
var root = path.join(__dirname, 'node_modules', 'promise-shortly');
var pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
(function check(value) {
  if (typeof value === 'string') {
    assert.ok(fs.existsSync(path.join(root, value)), 'missing from tarball: ' + value);
  } else {
    Object.keys(value).forEach(function (key) { check(value[key]); });
  }
})([pkg.main, pkg.types, pkg.exports]);

var api = require('promise-shortly');

function fail(err) {
  console.error(err);
  process.exit(1);
}

var ready = new api.Shortly({ capacity: 10, fillQuantity: 1, fillTime: 1000, initialCapacity: 1 });
ready.wait().then(function () {
  var full = new api.Shortly({ capacity: 10, fillQuantity: 1, fillTime: 100000, initialCapacity: 0 }, { limit: 1 });
  // One of these gets rejected, and the queue decides which.
  return new Promise(function (resolve, reject) {
    full.wait().then(null, resolve);
    full.wait().then(null, resolve);
    setTimeout(function () { reject(new Error('expected the queue to overflow')); }, 1000);
  }).then(function (err) {
    assert.ok(err instanceof api.BucketOverflowError, 'expected BucketOverflowError, got ' + err);
  });
}).then(function () {
  console.log('cjs ok');
  process.exit(0);
}).catch(fail);
