const kubernetes = {
  id: 'kubernetes', title: 'Kubernetes', color: 'blue',
  category: 'DevOps',
  description: 'kubectl, workloads, networking, config, scaling and debugging',
  sections: [
    {
      title: 'kubectl Basics',
      items: [
        { label: 'Look around', language: 'bash', code: `kubectl get pods                    # -A for every namespace, -w to watch\nkubectl get pods -o wide            # with node and IP\nkubectl get deploy,svc,ingress\nkubectl describe pod web-abc        # events are at the bottom\nkubectl get pod web-abc -o yaml\nkubectl explain deployment.spec.strategy    # built-in docs` },
        { label: 'Contexts and namespaces', language: 'bash', code: `kubectl config get-contexts\nkubectl config use-context staging\nkubectl config set-context --current --namespace=shop\nkubectl create namespace shop` },
        { label: 'Apply and delete', language: 'bash', code: `kubectl diff -f k8s/                # what would change\nkubectl apply -f k8s/\nkubectl apply -k overlays/prod      # Kustomize\nkubectl delete -f k8s/web.yaml\nkubectl create deployment web --image=nginx --dry-run=client -o yaml > web.yaml` },
      ]
    },
    {
      title: 'Workloads',
      items: [
        { label: 'Which one?', language: 'text', code: `Pod           one or more containers that live together; rarely made by hand\nDeployment    keeps N identical pods running: web apps and APIs\nStatefulSet   fixed names and their own disks: databases\nDaemonSet     one pod on every node: log collectors\nJob           runs until it finishes\nCronJob       a Job on a timetable` },
        { label: 'Deployment', language: 'yaml', code: `apiVersion: apps/v1\nkind: Deployment\nmetadata:\n  name: web\nspec:\n  replicas: 3\n  selector:\n    matchLabels: { app: web }\n  template:\n    metadata:\n      labels: { app: web }          # must match the selector\n    spec:\n      containers:\n        - name: web\n          image: ghcr.io/me/web:1.4.2   # never :latest\n          ports: [{ containerPort: 8080 }]\n          resources:\n            requests: { cpu: 100m, memory: 128Mi }\n            limits: { memory: 256Mi }\n          readinessProbe:           # ready for traffic?\n            httpGet: { path: /ready, port: 8080 }\n          livenessProbe:            # stuck? restart it\n            httpGet: { path: /healthz, port: 8080 }\n            initialDelaySeconds: 10` },
        { label: 'CronJob', language: 'yaml', code: `apiVersion: batch/v1\nkind: CronJob\nmetadata:\n  name: backup\nspec:\n  schedule: "0 3 * * *"\n  concurrencyPolicy: Forbid\n  jobTemplate:\n    spec:\n      backoffLimit: 2\n      template:\n        spec:\n          restartPolicy: Never\n          containers:\n            - name: backup\n              image: ghcr.io/me/backup:1.0` },
      ]
    },
    {
      title: 'Networking',
      items: [
        { label: 'Service', language: 'yaml', code: `apiVersion: v1\nkind: Service\nmetadata:\n  name: web\nspec:\n  type: ClusterIP        # inside only; NodePort or LoadBalancer for outside\n  selector: { app: web }\n  ports:\n    - port: 80           # the service\n      targetPort: 8080   # the container`, note: 'Other pods reach it at http://web, or http://web.shop.svc.cluster.local from another namespace.' },
        { label: 'Ingress with HTTPS', language: 'yaml', code: `apiVersion: networking.k8s.io/v1\nkind: Ingress\nmetadata:\n  name: web\n  annotations:\n    cert-manager.io/cluster-issuer: letsencrypt\nspec:\n  ingressClassName: nginx\n  tls:\n    - hosts: [shop.example.com]\n      secretName: shop-tls\n  rules:\n    - host: shop.example.com\n      http:\n        paths:\n          - path: /\n            pathType: Prefix\n            backend:\n              service: { name: web, port: { number: 80 } }` },
        { label: 'Only let some pods in', language: 'yaml', code: `apiVersion: networking.k8s.io/v1\nkind: NetworkPolicy\nmetadata:\n  name: db-from-api\nspec:\n  podSelector: { matchLabels: { app: db } }\n  policyTypes: [Ingress]\n  ingress:\n    - from:\n        - podSelector: { matchLabels: { app: api } }\n      ports: [{ port: 5432 }]` },
      ]
    },
    {
      title: 'Config & Storage',
      items: [
        { label: 'ConfigMaps and Secrets', language: 'bash', code: `kubectl create configmap web-config --from-literal=LOG_LEVEL=info\nkubectl create secret generic web-secret --from-env-file=.env\nkubectl get secret web-secret -o jsonpath='{.data.API_KEY}' | base64 -d`, note: 'Secrets are only base64-encoded, not hidden. Limit who can read them and turn on encryption at rest.' },
        { label: 'Use them in a pod', language: 'yaml', code: `containers:\n  - name: web\n    image: ghcr.io/me/web:1.4.2\n    envFrom:\n      - configMapRef: { name: web-config }\n      - secretRef: { name: web-secret }\n    volumeMounts:\n      - { name: data, mountPath: /data }\nvolumes:\n  - name: data\n    persistentVolumeClaim: { claimName: web-data }` },
        { label: 'Ask for a disk', language: 'yaml', code: `apiVersion: v1\nkind: PersistentVolumeClaim\nmetadata:\n  name: web-data\nspec:\n  accessModes: [ReadWriteOnce]\n  resources:\n    requests: { storage: 10Gi }` },
      ]
    },
    {
      title: 'Release & Scale',
      items: [
        { label: 'Rollouts', language: 'bash', code: `kubectl set image deployment/web web=ghcr.io/me/web:1.4.3\nkubectl rollout status deployment/web\nkubectl rollout history deployment/web\nkubectl rollout undo deployment/web\nkubectl rollout restart deployment/web    # pick up new config` },
        { label: 'Scale by hand or automatically', language: 'bash', code: `kubectl scale deployment/web --replicas=5\nkubectl autoscale deployment/web --min=2 --max=10 --cpu-percent=70\nkubectl get hpa\nkubectl top pods                          # needs metrics-server` },
        { label: 'Helm', language: 'bash', code: `helm repo add bitnami https://charts.bitnami.com/bitnami\nhelm upgrade --install web ./chart -f values.prod.yaml --atomic\nhelm template ./chart            # see the YAML without applying\nhelm list\nhelm rollback web 1` },
      ]
    },
    {
      title: 'Debugging',
      items: [
        { label: 'Look inside', language: 'bash', code: `kubectl logs web-abc -f\nkubectl logs web-abc --previous      # from before the crash\nkubectl logs -l app=web --all-containers\nkubectl exec -it web-abc -- sh\nkubectl debug -it web-abc --image=busybox --target=web   # when the image has no shell\nkubectl port-forward svc/web 8080:80\nkubectl get events --sort-by=.lastTimestamp` },
        { label: 'What the status means', language: 'text', code: `Pending             no node has room, or the disk isn't ready: describe pod\nImagePullBackOff    wrong image name, or no permission to pull it\nCrashLoopBackOff    the app keeps exiting: logs --previous\nOOMKilled           used more memory than its limit\nRunning but 0/1     the readiness check is failing\nNo traffic arrives  kubectl get endpointslices: labels may not match the selector` },
        { label: 'Node upkeep and permissions', language: 'bash', code: `kubectl drain node-1 --ignore-daemonsets --delete-emptydir-data\nkubectl uncordon node-1\nkubectl auth can-i delete pods --as=system:serviceaccount:shop:web` },
      ]
    },
  ]
}

export default kubernetes
