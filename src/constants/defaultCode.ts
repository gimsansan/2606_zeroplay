import type { PlaygroundMode } from '../types';

export const DEFAULT_CODE: Record<PlaygroundMode, string> = {
  react: `function Counter() {
  const [count, setCount] = React.useState(0);

  React.useEffect(() => {
    console.log('Counter mounted');
    return () => console.log('Counter unmounted');
  }, []);

  return (
    <div style={{ padding: 24, fontFamily: 'system-ui' }}>
      <h2 style={{ color: '#22d3ee', marginBottom: 12 }}>React Playground</h2>
      <p>Count: {count}</p>
      <button
        onClick={() => setCount((c) => c + 1)}
        style={{
          marginTop: 8,
          padding: '8px 16px',
          background: '#0891b2',
          color: 'white',
          border: 'none',
          borderRadius: 6,
          cursor: 'pointer',
        }}
      >
        Increment
      </button>
    </div>
  );
}

const TrackedCounter = withRenderTracking(Counter, 'Counter');
render(<TrackedCounter />);`,

  'react-native': `function App() {
  const [count, setCount] = React.useState(0);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>React Native Web</Text>
      <Text style={styles.count}>Count: {count}</Text>
      <TouchableOpacity style={styles.button} onPress={() => setCount(c => c + 1)}>
        <Text style={styles.buttonText}>Tap Me</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0f172a',
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#60a5fa',
    marginBottom: 12,
  },
  count: {
    fontSize: 18,
    color: '#e2e8f0',
    marginBottom: 16,
  },
  button: {
    backgroundColor: '#2563eb',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  buttonText: {
    color: '#fff',
    fontWeight: '600',
  },
});

const TrackedApp = withRenderTracking(App, 'App');
render(<TrackedApp />);`,

  javascript: `// Pure JavaScript — output appears in Virtual Console
console.log('Hello from ZeroPlay!');

const nums = [1, 2, 3, 4, 5];
const doubled = nums.map((n) => n * 2);
console.log('Doubled:', doubled);

function fibonacci(n) {
  if (n <= 1) return n;
  return fibonacci(n - 1) + fibonacci(n - 2);
}

console.log('Fibonacci(10):', fibonacci(10));
console.warn('This is a warning example');
console.error('This is an error example');`,

  python: `# Pure Python — output appears in Virtual Console
print("Hello from ZeroPlay Python!")

nums = [1, 2, 3, 4, 5]
doubled = [n * 2 for n in nums]
print(f"Doubled: {doubled}")

def fibonacci(n):
    if n <= 1:
        return n
    return fibonacci(n - 1) + fibonacci(n - 2)

print(f"Fibonacci(10): {fibonacci(10)}")

import math
print(f"Pi: {math.pi:.4f}")`,
};
