import React, { useState, useEffect, useRef } from 'react';

const ALGORITHMS = [
  {
    id: 1,
    name: 'Binary Search',
    steps: [
      'SET left = 0, right = array.length - 1',
      'WHILE left <= right',
      'SET mid = (left + right) / 2',
      'IF array[mid] == target RETURN mid',
      'IF array[mid] < target SET left = mid + 1',
      'ELSE SET right = mid - 1',
      'RETURN -1',
    ],
  },
  {
    id: 2,
    name: 'Bubble Sort',
    steps: [
      'FOR i = 0 TO array.length - 1',
      'FOR j = 0 TO array.length - i - 1',
      'IF array[j] > array[j + 1]',
      'SWAP array[j] AND array[j + 1]',
      'END FOR',
      'RETURN sorted array',
    ],
  },
  {
    id: 3,
    name: 'Quick Sort',
    steps: [
      'IF low < high',
      'SET pivot = partition(array, low, high)',
      'quickSort(array, low, pivot - 1)',
      'quickSort(array, pivot + 1, high)',
      'RETURN array',
    ],
  },
  {
    id: 4,
    name: 'Depth-First Search',
    steps: [
      'MARK node as visited',
      'PROCESS node value',
      'FOR EACH neighbor OF node',
      'IF neighbor NOT visited',
      'DFS(neighbor)',
      'END FOR',
    ],
  },
  {
    id: 5,
    name: 'Merge Sort',
    steps: [
      'IF array.length <= 1 RETURN array',
      'SET mid = array.length / 2',
      'SET left = mergeSort(array[0...mid])',
      'SET right = mergeSort(array[mid...end])',
      'RETURN merge(left, right)',
    ],
  },
  {
    id: 6,
    name: 'Breadth-First Search',
    steps: [
      'CREATE empty queue',
      'ENQUEUE start node',
      'MARK start as visited',
      'WHILE queue NOT empty',
      'SET current = DEQUEUE',
      'PROCESS current',
      'FOR EACH neighbor OF current',
      'IF neighbor NOT visited',
      'ENQUEUE neighbor',
      'MARK neighbor as visited',
    ],
  },
];

const GAME_DURATION = 180;

export default function App() {
  const [gameStarted, setGameStarted] = useState(false);
  const [timeLeft, setTimeLeft] = useState(GAME_DURATION);
  const [currentAlgorithmIndex, setCurrentAlgorithmIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [shuffledSteps, setShuffledSteps] = useState([]);
  const [placedSteps, setPlacedSteps] = useState([]);
  const [draggedItem, setDraggedItem] = useState(null);
  const [rotation, setRotation] = useState({});
  const [dropIndex, setDropIndex] = useState(null);

  const timerRef = useRef(null);

  useEffect(() => {
    if (gameStarted && timeLeft > 0) {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            endGame();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [gameStarted, timeLeft]);

  useEffect(() => {
    if (gameStarted) {
      loadAlgorithm(currentAlgorithmIndex);
    }
  }, [currentAlgorithmIndex, gameStarted]);

  const shuffleArray = (array) => {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  };

  const loadAlgorithm = (index) => {
    const algorithm = ALGORITHMS[index % ALGORITHMS.length];
    const steps = algorithm.steps.map((text, idx) => ({
      id: `${algorithm.id}-${idx}-${Date.now()}`,
      text,
      correctIndex: idx,
    }));
    setShuffledSteps(shuffleArray(steps));
    setPlacedSteps([]);
    setRotation({});
  };

  const startGame = () => {
    setGameStarted(true);
    setTimeLeft(GAME_DURATION);
    setScore(0);
    setCurrentAlgorithmIndex(0);
    loadAlgorithm(0);
  };

  const endGame = () => {
    setGameStarted(false);
    if (timerRef.current) clearInterval(timerRef.current);
  };

  const checkSolution = () => {
    const currentAlgo = ALGORITHMS[currentAlgorithmIndex % ALGORITHMS.length];
    if (placedSteps.length !== currentAlgo.steps.length) {
      return false;
    }

    const isCorrect = placedSteps.every(
      (step, index) => step.correctIndex === index
    );

    if (isCorrect) {
      setScore((prev) => prev + 1);
      setTimeout(() => {
        setCurrentAlgorithmIndex((prev) => prev + 1);
      }, 600);
      return true;
    }
    return false;
  };

  useEffect(() => {
    if (placedSteps.length > 0 && gameStarted) {
      checkSolution();
    }
  }, [placedSteps]);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleDragStart = (e, step, fromCanvas) => {
    setDraggedItem({ step, fromCanvas });
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDragEnter = (e, index) => {
    e.preventDefault();
    setDropIndex(index);
  };

  const handleDragLeave = () => {
    setDropIndex(null);
  };

  const handleDropToCanvas = (e, targetIndex = null) => {
    e.preventDefault();
    setDropIndex(null);

    if (draggedItem) {
      const { step, fromCanvas } = draggedItem;

      if (fromCanvas) {
        // Reordering within canvas
        const newPlaced = [...placedSteps];
        const currentIndex = newPlaced.findIndex(s => s.id === step.id);
        newPlaced.splice(currentIndex, 1);
        
        const insertIndex = targetIndex !== null ? targetIndex : newPlaced.length;
        newPlaced.splice(insertIndex, 0, step);
        
        setPlacedSteps(newPlaced);
      } else {
        // Adding from shuffled to canvas
        setShuffledSteps(prev => prev.filter(s => s.id !== step.id));
        
        const newPlaced = [...placedSteps];
        const insertIndex = targetIndex !== null ? targetIndex : newPlaced.length;
        newPlaced.splice(insertIndex, 0, step);
        
        setPlacedSteps(newPlaced);
      }
      setDraggedItem(null);
    }
  };

  const handleDropToShuffled = (e) => {
    e.preventDefault();
    if (draggedItem && draggedItem.fromCanvas) {
      const { step } = draggedItem;
      setPlacedSteps(prev => prev.filter(s => s.id !== step.id));
      setShuffledSteps(prev => [...prev, step]);
      setDraggedItem(null);
    }
  };

  const rotatePiece = (stepId, e) => {
    e.stopPropagation();
    setRotation(prev => ({
      ...prev,
      [stepId]: ((prev[stepId] || 0) + 90) % 360
    }));
  };

  const resetPuzzle = () => {
    loadAlgorithm(currentAlgorithmIndex);
  };

  if (!gameStarted) {
    return (
      <div style={styles.container}>
        <div style={styles.menuContainer}>
          <h1 style={styles.title}>⚡ Algo Blitz</h1>
          <p style={styles.subtitle}>
            Arrange algorithm steps in the correct order!
          </p>
          <div style={styles.instructions}>
            <div>• Drag pseudocode blocks to the canvas</div>
            <div>• Drop between blocks to insert at specific positions</div>
            <div>• Click the rotate icon (🔄) to rotate blocks</div>
            <div>• Complete the algorithm correctly</div>
            <div>• Solve as many as you can in 3 minutes!</div>
          </div>
          <button style={styles.startButton} onClick={startGame}>
            Start Game
          </button>
          {score > 0 && (
            <div style={styles.lastScore}>
              Last Score: {score} algorithm{score !== 1 ? 's' : ''}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div style={styles.statsContainer}>
          <div style={styles.statsText}>Score: {score}</div>
          <div style={styles.statsText}>Time: {formatTime(timeLeft)}</div>
        </div>
        <div style={styles.algorithmName}>
          {ALGORITHMS[currentAlgorithmIndex % ALGORITHMS.length].name}
        </div>
        <button style={styles.resetButton} onClick={resetPuzzle}>
          Reset Puzzle
        </button>
      </div>

      <div style={styles.canvasContainer}>
        <div style={styles.canvasLabel}>Puzzle Canvas</div>
        <div
          style={styles.canvas}
          onDragOver={handleDragOver}
          onDrop={(e) => handleDropToCanvas(e)}
        >
          {placedSteps.length === 0 ? (
            <div style={styles.canvasHint}>Drag pieces here</div>
          ) : (
            <>
              {placedSteps.map((step, index) => (
                <React.Fragment key={step.id}>
                  <div
                    style={{
                      ...styles.dropZone,
                      ...(dropIndex === index ? styles.dropZoneActive : {})
                    }}
                    onDragEnter={(e) => handleDragEnter(e, index)}
                    onDragOver={handleDragOver}
                    onDrop={(e) => handleDropToCanvas(e, index)}
                  >
                    {dropIndex === index && <div style={styles.dropIndicator}>Drop here</div>}
                  </div>
                  <div
                    draggable
                    onDragStart={(e) => handleDragStart(e, step, true)}
                    style={{
                      ...styles.piece,
                      transform: `rotate(${rotation[step.id] || 0}deg)`,
                    }}
                  >
                    <div style={styles.pieceContent}>
                      <div style={styles.pieceText}>{step.text}</div>
                      <button
                        style={styles.rotateButton}
                        onClick={(e) => rotatePiece(step.id, e)}
                        onMouseDown={(e) => e.stopPropagation()}
                      >
                        🔄
                      </button>
                    </div>
                  </div>
                </React.Fragment>
              ))}
              <div
                style={{
                  ...styles.dropZone,
                  ...(dropIndex === placedSteps.length ? styles.dropZoneActive : {})
                }}
                onDragEnter={(e) => handleDragEnter(e, placedSteps.length)}
                onDragOver={handleDragOver}
                onDrop={(e) => handleDropToCanvas(e, placedSteps.length)}
              >
                {dropIndex === placedSteps.length && <div style={styles.dropIndicator}>Drop here</div>}
              </div>
            </>
          )}
        </div>
      </div>

      <div style={styles.piecesContainer}>
        <div style={styles.piecesLabel}>Available Pieces</div>
        <div
          style={styles.piecesArea}
          onDragOver={handleDragOver}
          onDrop={handleDropToShuffled}
        >
          {shuffledSteps.map((step) => (
            <div
              key={step.id}
              draggable
              onDragStart={(e) => handleDragStart(e, step, false)}
              style={{
                ...styles.piece,
                transform: `rotate(${rotation[step.id] || 0}deg)`,
              }}
            >
              <div style={styles.pieceContent}>
                <div style={styles.pieceText}>{step.text}</div>
                <button
                  style={styles.rotateButton}
                  onClick={(e) => rotatePiece(step.id, e)}
                  onMouseDown={(e) => e.stopPropagation()}
                >
                  🔄
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: {
    width: '100vw',
    height: '100vh',
    backgroundColor: '#1a1a2e',
    color: '#ffffff',
    fontFamily: 'system-ui, -apple-system, sans-serif',
    overflow: 'hidden',
  },
  menuContainer: {
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    height: '100vh',
    padding: '20px',
  },
  title: {
    fontSize: '56px',
    fontWeight: 'bold',
    color: '#00d4ff',
    margin: '0 0 10px 0',
  },
  subtitle: {
    fontSize: '20px',
    color: '#ffffff',
    marginBottom: '30px',
    textAlign: 'center',
  },
  instructions: {
    fontSize: '18px',
    color: '#b0b0b0',
    marginBottom: '40px',
    lineHeight: '1.8',
    textAlign: 'left',
  },
  startButton: {
    backgroundColor: '#00d4ff',
    color: '#1a1a2e',
    border: 'none',
    padding: '15px 40px',
    fontSize: '20px',
    fontWeight: 'bold',
    borderRadius: '10px',
    cursor: 'pointer',
    transition: 'transform 0.2s',
  },
  lastScore: {
    marginTop: '20px',
    fontSize: '18px',
    color: '#00d4ff',
  },
  header: {
    padding: '20px',
    backgroundColor: '#0f0f1e',
    borderBottom: '2px solid #00d4ff',
  },
  statsContainer: {
    display: 'flex',
    justifyContent: 'space-between',
    marginBottom: '15px',
  },
  statsText: {
    fontSize: '20px',
    fontWeight: 'bold',
    color: '#00d4ff',
  },
  algorithmName: {
    fontSize: '24px',
    fontWeight: 'bold',
    color: '#ffffff',
    textAlign: 'center',
    marginBottom: '10px',
  },
  resetButton: {
    backgroundColor: '#ff6b6b',
    color: '#ffffff',
    border: 'none',
    padding: '8px 16px',
    fontSize: '14px',
    borderRadius: '6px',
    cursor: 'pointer',
    display: 'block',
    margin: '0 auto',
  },
  canvasContainer: {
    padding: '20px',
    height: 'calc(50vh - 100px)',
    display: 'flex',
    flexDirection: 'column',
  },
  canvasLabel: {
    fontSize: '18px',
    color: '#00d4ff',
    marginBottom: '10px',
    fontWeight: 'bold',
  },
  canvas: {
    flex: 1,
    backgroundColor: '#0f0f1e',
    borderRadius: '10px',
    border: '3px dashed #00d4ff',
    padding: '15px',
    overflowY: 'auto',
    minHeight: '200px',
  },
  canvasHint: {
    color: '#666',
    fontSize: '18px',
    textAlign: 'center',
    marginTop: '60px',
  },
  piecesContainer: {
    padding: '20px',
    height: 'calc(50vh - 100px)',
    display: 'flex',
    flexDirection: 'column',
    borderTop: '2px solid #00d4ff',
  },
  piecesLabel: {
    fontSize: '18px',
    color: '#00d4ff',
    marginBottom: '10px',
    fontWeight: 'bold',
  },
  piecesArea: {
    flex: 1,
    overflowY: 'auto',
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
  },
  piece: {
    backgroundColor: '#16213e',
    borderRadius: '8px',
    padding: '15px',
    border: '2px solid #00d4ff',
    transition: 'all 0.3s ease',
    userSelect: 'none',
    cursor: 'grab',
  },
  pieceContent: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: '10px',
  },
  pieceText: {
    color: '#ffffff',
    fontSize: '15px',
    fontFamily: 'monospace',
    flex: 1,
  },
  rotateButton: {
    backgroundColor: 'transparent',
    border: '1px solid #00d4ff',
    borderRadius: '4px',
    padding: '4px 8px',
    fontSize: '16px',
    cursor: 'pointer',
    transition: 'all 0.2s',
    flexShrink: 0,
  },
  dropZone: {
    height: '8px',
    margin: '4px 0',
    transition: 'all 0.2s',
    position: 'relative',
  },
  dropZoneActive: {
    height: '40px',
    backgroundColor: 'rgba(0, 212, 255, 0.1)',
    border: '2px dashed #00d4ff',
    borderRadius: '4px',
  },
  dropIndicator: {
    color: '#00d4ff',
    textAlign: 'center',
    fontSize: '23px',
    lineHeight: '55px',
  },
};