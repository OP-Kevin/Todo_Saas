const { validateCreatePlan } = require('../Backend/middleware/planValidation.middleware');

function makeRes() {
  const out = { statusCalled: null, jsonCalled: null };
  return {
    status(code) { out.statusCalled = code; return this; },
    json(obj) { out.jsonCalled = obj; },
    _out: out,
  };
}

async function runTest(name, body) {
  const req = { body };
  const res = makeRes();
  let nextCalled = false;
  await new Promise((resolve) => {
    validateCreatePlan(req, res, () => { nextCalled = true; resolve(); });
    // If middleware returned response synchronously, resolve after tiny delay
    setTimeout(resolve, 10);
  });
  console.log('---', name, '---');
  console.log('nextCalled:', nextCalled);
  console.log('res:', res._out);
  console.log('req.body.maxUsers:', req.body.maxUsers);
  console.log('\n');
}

(async () => {
  await runTest('valid-numeric', { name: 'Pro', price: 100, duration: '1 month', maxUsers: 50, features: ['a'] });
  await runTest('valid-unlimited-string', { name: 'Pro', price: 100, duration: '1 month', maxUsers: 'Unlimited', features: ['a'] });
  await runTest('valid-numeric-string', { name: 'Pro', price: 100, duration: '1 month', maxUsers: '200', features: ['a'] });
  await runTest('blank-max', { name: 'Pro', price: 100, duration: '1 month', maxUsers: '', features: ['a'] });
  await runTest('missing-max', { name: 'Pro', price: 100, duration: '1 month', features: ['a'] });
})();