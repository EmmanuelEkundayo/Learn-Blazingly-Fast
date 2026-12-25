const reinforcementLearning = {
  id: 'reinforcement-learning',
  title: 'Reinforcement Learning',
  color: 'red',
  category: 'AI & ML',
  description: 'MDPs, Bellman equations, Q-learning, policy gradients, exploration, and RLHF',
  sections: [
    {
      title: 'Vocabulary',
      items: [
        { label: 'The loop', language: 'text', code: `Agent observes state s -> takes action a -> environment returns
reward r and next state s' -> repeat until the episode ends

Policy π(a | s)   how the agent picks actions
Return Gₜ         total discounted future reward
Discount γ        0 ≤ γ < 1; how much the future counts
Value V(s)        expected return starting from s
Q-value Q(s, a)   expected return taking a in s, then following π
Advantage A       Q(s, a) - V(s): how much better a is than average` },
        { label: 'Markov decision process', language: 'text', code: `MDP = (S, A, P, R, γ)
S  states             A  actions
P  P(s' | s, a)       transition probabilities
R  reward function    γ  discount

Markov property: the next state depends only on the current state and action`, note: 'If the agent cannot see the whole state (poker, partial camera view), it is a POMDP' },
      ]
    },
    {
      title: 'Bellman Equations',
      items: [
        { label: 'Return and value', language: 'text', code: `Gₜ = rₜ₊₁ + γ rₜ₊₂ + γ² rₜ₊₃ + ...  =  rₜ₊₁ + γ Gₜ₊₁

V^π(s)   = E[ r + γ V^π(s') ]
Q^π(s,a) = E[ r + γ Q^π(s', a') ],   a' ~ π

Optimal:
Q*(s,a)  = E[ r + γ max_a' Q*(s', a') ]
π*(s)    = argmax_a Q*(s, a)`, note: 'Every value-based method is some way of making the left side match the right side' },
        { label: 'Discount intuition', language: 'text', code: `γ = 0      only the next reward matters (greedy)
γ = 0.9    a reward 10 steps away is worth 0.9¹⁰ ≈ 0.35
γ = 0.99   effective horizon ≈ 1 / (1 - γ) = 100 steps` },
      ]
    },
    {
      title: 'Method Families',
      items: [
        { label: 'Map', language: 'text', code: `Model-based    learn/know P and R, then plan     value iteration, MCTS, Dyna
Model-free     learn from experience only

Value-based    learn Q, act greedily              Q-learning, SARSA, DQN
Policy-based   learn π directly                   REINFORCE
Actor-critic   policy (actor) + value (critic)    A2C, PPO, SAC

On-policy      learns from its current policy     SARSA, REINFORCE, PPO
Off-policy     can learn from old/other data      Q-learning, DQN, SAC` },
        { label: 'Picking one', language: 'text', code: `Small discrete states          tabular Q-learning
Discrete actions, image input  DQN family
Continuous actions (robotics)  SAC, TD3, PPO
Stable general-purpose default PPO
Known model / board games      planning + search (MCTS)` },
      ]
    },
    {
      title: 'Tabular Q-Learning',
      items: [
        { label: 'Full example (Gymnasium)', language: 'python', code: `import numpy as np
import gymnasium as gym

env = gym.make("FrozenLake-v1", is_slippery=False)
Q = np.zeros((env.observation_space.n, env.action_space.n))
alpha, gamma, eps = 0.1, 0.99, 1.0
rng = np.random.default_rng(0)

for episode in range(2000):
    s, _ = env.reset()
    done = False
    while not done:
        if rng.random() < eps:
            a = env.action_space.sample()          # explore
        else:
            a = int(np.argmax(Q[s]))               # exploit
        s2, r, terminated, truncated, _ = env.step(a)
        target = r + gamma * np.max(Q[s2]) * (not terminated)
        Q[s, a] += alpha * (target - Q[s, a])      # TD update
        s, done = s2, terminated or truncated
    eps = max(0.05, eps * 0.995)                   # decay exploration`, note: 'Do not bootstrap from a terminal state: its future value is 0. A time-limit truncation is not terminal' },
        { label: 'Q-learning vs SARSA', language: 'text', code: `Q-learning  target = r + γ max_a' Q(s', a')     off-policy, learns optimal path
SARSA       target = r + γ Q(s', a')            on-policy, a' is the action actually taken

Cliff walking: Q-learning hugs the cliff edge (optimal but risky while exploring);
SARSA learns the safer path because it accounts for its own random moves` },
      ]
    },
    {
      title: 'Exploration',
      items: [
        { label: 'Strategies', language: 'text', code: `ε-greedy       random action with probability ε; decay ε over time
Softmax        sample actions in proportion to e^(Q / temperature)
UCB            pick argmax  Q(a) + c √(ln t / N(a))   bonus for rarely tried actions
Entropy bonus  reward the policy for staying random (SAC, PPO)
Curiosity      intrinsic reward for surprising states (sparse-reward games)`, note: 'Exploration vs exploitation: too little and the agent locks onto a bad habit; too much and it never uses what it learned' },
        { label: 'Multi-armed bandits', language: 'text', code: `RL with one state: pick an arm, get a reward, repeat
Used for A/B tests that shift traffic to the winner, ad selection, recommendations
Algorithms: ε-greedy, UCB1, Thompson sampling (sample from each arm's posterior)` },
      ]
    },
    {
      title: 'Deep RL',
      items: [
        { label: 'DQN tricks', language: 'text', code: `Replay buffer    store transitions, train on random minibatches (breaks correlation)
Target network   a slowly-updated copy computes targets (stops chasing a moving target)
Double DQN       choose a' with the online net, evaluate with the target net
                 (reduces overestimation of Q)` },
        { label: 'Policy gradients', language: 'text', code: `∇J(θ) = E[ ∇ log π_θ(a | s) · Aₜ ]

Increase the log-probability of actions that did better than expected.
REINFORCE uses the full return Gₜ: unbiased but very noisy.
Subtracting a baseline V(s) (advantage) cuts variance without adding bias.` },
        { label: 'PPO in one line', language: 'text', code: `L = E[ min( ratio · A,  clip(ratio, 1 - ε, 1 + ε) · A ) ],  ratio = π_new(a|s) / π_old(a|s)`, note: 'The clip stops one update from moving the policy too far, which is why PPO is stable and popular' },
      ]
    },
    {
      title: 'RLHF & Pitfalls',
      items: [
        { label: 'RL from human feedback', language: 'text', code: `1. Supervised fine-tune a language model on good examples
2. Collect human preferences: "response A is better than B"
3. Train a reward model to predict those preferences
4. Optimize the model against the reward model (often PPO),
   with a KL penalty that keeps it close to the original model

DPO: skips the separate reward model and trains directly on preference pairs` },
        { label: 'What goes wrong', language: 'text', code: `Reward hacking       agent finds a loophole that scores well but misses the goal
Sparse rewards       almost no signal; use shaping, curricula, or demonstrations
Instability          results swing between random seeds; report several seeds
Sample inefficiency  needs millions of steps; simulators and off-policy reuse help
Sim-to-real gap      policy trained in simulation fails on the real robot`, note: 'Write the reward for the outcome you want, then watch episodes to see what the agent actually does' },
      ]
    },
    {
      title: 'Planning & Value Estimates',
      items: [
        { label: 'Value iteration', language: 'python', code: `def value_iteration(states, actions, transitions, gamma=0.9, tol=1e-6):\n    # transitions[s][a] = [(probability, next_state, reward), ...]\n    V = {s: 0.0 for s in states}\n    while True:\n        change = 0.0\n        for s in states:\n            best = max(sum(p * (r + gamma * V[n]) for p, n, r in transitions[s][a]) for a in actions)\n            change = max(change, abs(best - V[s]))\n            V[s] = best\n        if change < tol:\n            return V` },
        { label: 'Monte Carlo, TD and n-step', language: 'text', code: `Monte Carlo   wait for the end of the episode   no bias, high variance\nTD(0)         update after one step             some bias, low variance\nn-step        n real rewards, then an estimate  in between\nTD(λ)         blends every n                    λ=0 is TD(0), λ=1 is Monte Carlo\n\nTD error      δ = r + γV(s') - V(s)` },
        { label: 'Advantage and GAE', language: 'text', code: `Advantage     A(s,a) = Q(s,a) - V(s)     better or worse than usual here?\nGAE           Aₜ = δₜ + (γλ)δₜ₊₁ + (γλ)²δₜ₊₂ + …\nCommon        γ = 0.99, λ = 0.95` },
      ]
    },
    {
      title: 'Practical Training',
      items: [
        { label: 'Environment loop', language: 'python', code: `import gymnasium as gym\n\nenv = gym.make("CartPole-v1")\nobs, info = env.reset(seed=0)\ntotal = 0\nwhile True:\n    action = env.action_space.sample()         # replace with your policy\n    obs, reward, terminated, truncated, info = env.step(action)\n    total += reward\n    if terminated or truncated:                # finished, or ran out of time\n        break` },
        { label: 'Train with a library', language: 'python', code: `from stable_baselines3 import PPO\nfrom stable_baselines3.common.evaluation import evaluate_policy\n\nmodel = PPO("MlpPolicy", "CartPole-v1", verbose=1, seed=0)\nmodel.learn(total_timesteps=50_000)\nmean, std = evaluate_policy(model, model.get_env(), n_eval_episodes=20)` },
        { label: 'PPO starting values', language: 'text', code: `learning rate    3e-4        clip range       0.2\ndiscount γ       0.99        GAE λ            0.95\nrollout          2048        minibatch        64\nepochs           10          entropy bonus    0.0 to 0.01` },
        { label: 'Debugging checklist', language: 'text', code: `[ ] A random policy and a hand-written one as baselines\n[ ] Solves CartPole before your real problem\n[ ] Observations scaled to about [-1, 1], rewards not huge\n[ ] Terminated and truncated handled differently when bootstrapping\n[ ] At least 5 random seeds before claiming an improvement\n[ ] Watch the agent: high reward can mean it found a loophole` },
      ]
    },
    {
      title: 'Vocabulary Pairs',
      items: [
        { label: 'Know the difference', language: 'text', code: `On-policy / off-policy       learns from its own actions / from any data\nModel-based / model-free     learns how the world works / only what to do\nValue-based / policy-based   scores actions / outputs actions directly\nOffline RL                   fixed dataset, no new interaction\nImitation learning           copies an expert, no rewards needed` },
      ]
    },
  ]
}

export default reinforcementLearning
