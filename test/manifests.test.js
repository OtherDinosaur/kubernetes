const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const read = (...parts) => fs.readFileSync(path.join(root, ...parts), 'utf8');

test('a base descreve os recursos Kubernetes essenciais', () => {
  const files = [
    'deployment.yaml',
    'service.yaml',
    'ingress.yaml',
    'hpa.yaml',
    'pdb.yaml'
  ];
  const kustomization = read('k8s', 'base', 'kustomization.yaml');

  for (const file of files) {
    assert.match(kustomization, new RegExp(`- ${file}`));
  }

  const deployment = read('k8s', 'base', 'deployment.yaml');
  assert.match(deployment, /kind: Deployment/);
  assert.match(deployment, /configMapRef:/);
  assert.match(deployment, /secretRef:/);
  assert.match(deployment, /readinessProbe:/);
  assert.match(deployment, /livenessProbe:/);
  assert.match(deployment, /requests:/);

  assert.match(read('k8s', 'base', 'hpa.yaml'), /apiVersion: autoscaling\/v2/);
  assert.match(read('k8s', 'base', 'hpa.yaml'), /averageUtilization: 70/);
});

test('os overlays isolam os ambientes e não versionam segredos reais', () => {
  for (const environment of ['dev', 'prod']) {
    const kustomization = read('k8s', 'overlays', environment, 'kustomization.yaml');
    const example = path.join(root, 'k8s', 'overlays', environment, 'secret.env.example');

    assert.match(kustomization, new RegExp(`namespace: k8s-lab-${environment}`));
    assert.match(kustomization, /secretGenerator:/);
    assert.equal(fs.existsSync(example), true);
  }

  assert.match(read('.gitignore'), /k8s\/\*\*\/secret\.env/);
});

