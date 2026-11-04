// Runs against the installed tarball.
import assert from 'assert';
import { BucketOverflowError, Shortly } from 'promise-shortly';

function fail(err) {
  console.error(err);
  process.exit(1);
}

const ready = new Shortly({ capacity: 10, fillQuantity: 1, fillTime: 1000, initialCapacity: 1 });
ready.wait().then(() => {
  const full = new Shortly({ capacity: 10, fillQuantity: 1, fillTime: 100000, initialCapacity: 0 }, { limit: 1 });
  // One of these gets rejected, and the queue decides which.
  return new Promise((resolve, reject) => {
    full.wait().then(null, resolve);
    full.wait().then(null, resolve);
    setTimeout(() => reject(new Error('expected the queue to overflow')), 1000);
  }).then((err) => {
    assert.ok(err instanceof BucketOverflowError, 'expected BucketOverflowError, got ' + err);
  });
}).then(() => {
  console.log('esm ok');
  process.exit(0);
}).catch(fail);
