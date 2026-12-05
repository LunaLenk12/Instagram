"use client"

import React, { useState, useEffect, useRef, useCallback } from 'react';

const GRID_SIZE = 40;
const CELL_SIZE = 20;
const INITIAL_SNAKE = [{ x: 10, y: 10 }];
const INITIAL_DIRECTION = { x: 1, y: 0 };
const INITIAL_SPEED = 50;

const IMMORTALITY_DURATION = 20000; // ms
const IMMORTALITY_FOOD_CHANCE = 0.15; // chance a new food is a power-up

function getRandomFoodPosition(snake) {
  let position;
  do {
    position = {
      x: Math.floor(Math.random() * GRID_SIZE),
      y: Math.floor(Math.random() * GRID_SIZE),
    };
  } while (snake.some((seg) => seg.x === position.x && seg.y === position.y));
  return position;
}

function spawnFood(snake) {
  const position = getRandomFoodPosition(snake);
  const isPower = Math.random() < IMMORTALITY_FOOD_CHANCE;
  return { ...position, type: isPower ? 'power' : 'normal' };
}

export default function SnakeGame() {
  const [snake, setSnake] = useState(INITIAL_SNAKE);
  const [food, setFood] = useState({ x: 15, y: 10, type: 'normal' });
  const [direction, setDirection] = useState(INITIAL_DIRECTION);
  const [isRunning, setIsRunning] = useState(false);
  const [isGameOver, setIsGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [immortalUntil, setImmortalUntil] = useState(0);
  const [immortalRemaining, setImmortalRemaining] = useState(0);

  const directionRef = useRef(direction);
  const nextDirectionQueue = useRef([]);
  const immortalUntilRef = useRef(0);

  useEffect(() => {
    directionRef.current = direction;
  }, [direction]);

  const resetGame = useCallback(() => {
    setSnake(INITIAL_SNAKE);
    setFood(spawnFood(INITIAL_SNAKE));
    setDirection(INITIAL_DIRECTION);
    directionRef.current = INITIAL_DIRECTION;
    nextDirectionQueue.current = [];
    setIsGameOver(false);
    setScore(0);
    setIsRunning(true);
    setImmortalUntil(0);
    immortalUntilRef.current = 0;
    setImmortalRemaining(0);
  }, []);

  const changeDirection = useCallback((newDir) => {
    const queue = nextDirectionQueue.current;
    const last = queue.length > 0 ? queue[queue.length - 1] : directionRef.current;
    // prevent reversing directly into itself
    if (newDir.x === -last.x && newDir.y === -last.y) return;
    if (newDir.x === last.x && newDir.y === last.y) return;
    if (queue.length < 2) {
      queue.push(newDir);
    }
  }, []);

  useEffect(() => {
    const handleKeyDown = (e) => {
      switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          e.preventDefault();
          if (!isRunning && !isGameOver) setIsRunning(true);
          changeDirection({ x: 0, y: -1 });
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          e.preventDefault();
          if (!isRunning && !isGameOver) setIsRunning(true);
          changeDirection({ x: 0, y: 1 });
          break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
          e.preventDefault();
          if (!isRunning && !isGameOver) setIsRunning(true);
          changeDirection({ x: -1, y: 0 });
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          e.preventDefault();
          if (!isRunning && !isGameOver) setIsRunning(true);
          changeDirection({ x: 1, y: 0 });
          break;
        case ' ':
          e.preventDefault();
          if (isGameOver) {
            resetGame();
          } else {
            setIsRunning((prev) => !prev);
          }
          break;
        default:
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isRunning, isGameOver, changeDirection, resetGame]);

  useEffect(() => {
    if (!isRunning || isGameOver) return;

    const interval = setInterval(() => {
      if (nextDirectionQueue.current.length > 0) {
        const nextDir = nextDirectionQueue.current.shift();
        setDirection(nextDir);
        directionRef.current = nextDir;
      }

      setSnake((prevSnake) => {
        const currentDirection = directionRef.current;
        const newHead = {
          x: prevSnake[0].x + currentDirection.x,
          y: prevSnake[0].y + currentDirection.y,
        };

        const isImmortal = Date.now() < immortalUntilRef.current;

        // wall collision - immortal snake wraps around instead of dying
        let wrappedHead = newHead;
        const hitWall =
          newHead.x < 0 ||
          newHead.x >= GRID_SIZE ||
          newHead.y < 0 ||
          newHead.y >= GRID_SIZE;

        if (hitWall) {
          if (!isImmortal) {
            setIsGameOver(true);
            setIsRunning(false);
            return prevSnake;
          }
          wrappedHead = {
            x: (newHead.x + GRID_SIZE) % GRID_SIZE,
            y: (newHead.y + GRID_SIZE) % GRID_SIZE,
          };
        }

        // self collision - ignored while immortal
        if (
          !isImmortal &&
          prevSnake.some((seg) => seg.x === wrappedHead.x && seg.y === wrappedHead.y)
        ) {
          setIsGameOver(true);
          setIsRunning(false);
          return prevSnake;
        }

        const newSnake = [wrappedHead, ...prevSnake];

        if (wrappedHead.x === food.x && wrappedHead.y === food.y) {
          if (food.type === 'power') {
            const until = Date.now() + IMMORTALITY_DURATION;
            immortalUntilRef.current = until;
            setImmortalUntil(until);
          }
          setScore((prev) => {
            const updated = prev + (food.type === 'power' ? 30 : 10);
            setHighScore((hs) => Math.max(hs, updated));
            return updated;
          });
          setFood(spawnFood(newSnake));
        } else {
          newSnake.pop();
        }

        return newSnake;
      });
    }, INITIAL_SPEED);

    return () => clearInterval(interval);
  }, [isRunning, isGameOver, food]);

  useEffect(() => {
    if (immortalUntil === 0) return;

    const tick = () => {
      const remaining = Math.max(0, immortalUntil - Date.now());
      setImmortalRemaining(remaining);
    };
    tick();
    const countdownInterval = setInterval(tick, 100);
    return () => clearInterval(countdownInterval);
  }, [immortalUntil]);

  const isImmortalNow = immortalRemaining > 0;

  const handleStart = () => {
    if (isGameOver) {
      resetGame();
    } else {
      setIsRunning((prev) => !prev);
    }
  };

  const handleDirectionButton = (dir) => {
    if (!isRunning && !isGameOver) setIsRunning(true);
    changeDirection(dir);
  };

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '16px',
        padding: '24px',
        fontFamily:
          '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        background: '#1a1a2e',
        minHeight: '100vh',
        color: '#eee',
      }}
    >
      <h1 style={{ margin: 0, fontSize: '28px', fontWeight: 600, letterSpacing: '1px' }}>
        Snake
      </h1>

      <div style={{ display: 'flex', gap: '24px', fontSize: '15px', alignItems: 'center' }}>
        <span>Score: <strong>{score}</strong></span>
        <span>Best: <strong>{highScore}</strong></span>
        {isImmortalNow && (
          <span
            style={{
              color: '#ffd23f',
              fontWeight: 600,
              padding: '2px 10px',
              border: '1px solid #ffd23f',
              borderRadius: '12px',
              fontSize: '13px',
            }}
          >
            Immortal {(immortalRemaining / 1000).toFixed(1)}s
          </span>
        )}
      </div>

      <div
        style={{
          position: 'relative',
          width: GRID_SIZE * CELL_SIZE,
          height: GRID_SIZE * CELL_SIZE,
          background: '#0f0f1e',
          border: '2px solid #4ecca3',
          borderRadius: '6px',
          overflow: 'hidden',
        }}
      >
        {snake.map((segment, index) => {
          const headColor = isImmortalNow ? '#ffd23f' : '#4ecca3';
          const bodyColor = isImmortalNow ? '#e6b800' : '#3a9d7f';
          return (
            <div
              key={index}
              style={{
                position: 'absolute',
                left: segment.x * CELL_SIZE,
                top: segment.y * CELL_SIZE,
                width: CELL_SIZE,
                height: CELL_SIZE,
                background: index === 0 ? headColor : bodyColor,
                borderRadius: index === 0 ? '4px' : '2px',
                boxSizing: 'border-box',
                border: isImmortalNow ? '1px solid #fff3c4' : '1px solid #0f0f1e',
                boxShadow: isImmortalNow ? '0 0 6px rgba(255, 210, 63, 0.7)' : 'none',
                transition: 'background 0.2s ease',
              }}
            />
          );
        })}

        <div
          style={{
            position: 'absolute',
            left: food.x * CELL_SIZE,
            top: food.y * CELL_SIZE,
            width: CELL_SIZE,
            height: CELL_SIZE,
            background: food.type === 'power' ? '#ffd23f' : '#e94560',
            borderRadius: food.type === 'power' ? '4px' : '50%',
            boxSizing: 'border-box',
            boxShadow: food.type === 'power' ? '0 0 8px rgba(255, 210, 63, 0.9)' : 'none',
            transform: food.type === 'power' ? 'rotate(45deg) scale(0.85)' : 'none',
          }}
        />

        {(!isRunning || isGameOver) && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: 'rgba(15, 15, 30, 0.85)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '12px',
              textAlign: 'center',
              padding: '16px',
            }}
          >
            {isGameOver ? (
              <>
                <div style={{ fontSize: '20px', fontWeight: 600, color: '#e94560' }}>
                  Game over
                </div>
                <div style={{ fontSize: '14px', color: '#ccc' }}>
                  Final score: {score}
                </div>
              </>
            ) : (
              <div style={{ fontSize: '14px', color: '#ccc', maxWidth: '180px' }}>
                Use arrow keys or WASD to move
              </div>
            )}
            <button
              onClick={handleStart}
              style={{
                padding: '8px 20px',
                background: '#4ecca3',
                color: '#0f0f1e',
                border: 'none',
                borderRadius: '4px',
                fontSize: '14px',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              {isGameOver ? 'Play again' : 'Start'}
            </button>
          </div>
        )}
      </div>

      <button
        onClick={() => setIsRunning((prev) => !prev)}
        disabled={isGameOver}
        style={{
          padding: '6px 16px',
          background: 'transparent',
          color: '#4ecca3',
          border: '1px solid #4ecca3',
          borderRadius: '4px',
          fontSize: '13px',
          cursor: isGameOver ? 'default' : 'pointer',
          opacity: isGameOver ? 0.4 : 1,
        }}
      >
        {isRunning ? 'Pause' : 'Resume'}
      </button>

      {/* on-screen directional controls for touch devices */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 40px)',
          gridTemplateRows: 'repeat(3, 40px)',
          gap: '4px',
          marginTop: '8px',
        }}
      >
        <div />
        <button
          onClick={() => handleDirectionButton({ x: 0, y: -1 })}
          style={arrowButtonStyle}
        >
          ↑
        </button>
        <div />
        <button
          onClick={() => handleDirectionButton({ x: -1, y: 0 })}
          style={arrowButtonStyle}
        >
          ←
        </button>
        <div />
        <button
          onClick={() => handleDirectionButton({ x: 1, y: 0 })}
          style={arrowButtonStyle}
        >
          →
        </button>
        <div />
        <button
          onClick={() => handleDirectionButton({ x: 0, y: 1 })}
          style={arrowButtonStyle}
        >
          ↓
        </button>
        <div />
      </div>

      <p style={{ fontSize: '12px', color: '#888', maxWidth: '320px', textAlign: 'center' }}>
        Arrow keys / WASD to move, Space to pause or restart.
      </p>
    </div>
  );
}

const arrowButtonStyle = {
  background: '#232342',
  color: '#4ecca3',
  border: '1px solid #4ecca3',
  borderRadius: '4px',
  fontSize: '16px',
  cursor: 'pointer',
};