import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface WeatherData {
  name: string;
  country: string;
  temp: number;
  feels_like: number;
  humidity: number;
  description: string;
  icon: string;
  wind_speed: number;
  pressure: number;
  visibility: number;
  temp_min: number;
  temp_max: number;
}

interface ForecastDay {
  date: string;
  temp_min: number;
  temp_max: number;
  temp_day: number;
  description: string;
  icon: string;
  humidity: number;
  wind_speed: number;
  pop: number; // Probability of precipitation
}

interface ForecastData {
  daily: ForecastDay[];
}


// Weather icon mapping using SVG icons
const weatherIcons: Record<string, React.ReactNode> = {
  '01d': ( // Clear sky day
    <svg className="w-24 h-24" viewBox="0 0 100 100" fill="none">
      <circle cx="50" cy="50" r="20" fill="#FFD93D" stroke="#F9A825" strokeWidth="2" />
      <g stroke="#FFD93D" strokeWidth="3" strokeLinecap="round">
        <line x1="50" y1="10" x2="50" y2="20" />
        <line x1="50" y1="80" x2="50" y2="90" />
        <line x1="10" y1="50" x2="20" y2="50" />
        <line x1="80" y1="50" x2="90" y2="50" />
        <line x1="21.72" y1="21.72" x2="28.79" y2="28.79" />
        <line x1="71.21" y1="71.21" x2="78.28" y2="78.28" />
        <line x1="21.72" y1="78.28" x2="28.79" y2="71.21" />
        <line x1="71.21" y1="28.79" x2="78.28" y2="21.72" />
      </g>
    </svg>
  ),
  '01n': ( // Clear sky night
    <svg className="w-24 h-24" viewBox="0 0 100 100" fill="none">
      <path d="M50 20C38.95 20 30 28.95 30 40C30 51.05 38.95 60 50 60C55.52 60 60.55 57.89 64.39 54.39C55.39 53.15 48.5 45.41 48.5 36C48.5 31.05 50.28 26.52 53.24 23.03C52.19 20.75 51.19 20 50 20Z" fill="#B0BEC5" stroke="#90A4AE" strokeWidth="2" />
      <circle cx="72" cy="32" r="2" fill="#B0BEC5" />
      <circle cx="80" cy="45" r="1.5" fill="#B0BEC5" />
      <circle cx="75" cy="55" r="1" fill="#B0BEC5" />
    </svg>
  ),
  '02d': ( // Few clouds day
    <svg className="w-24 h-24" viewBox="0 0 100 100" fill="none">
      <circle cx="35" cy="35" r="15" fill="#FFD93D" stroke="#F9A825" strokeWidth="2" />
      <g stroke="#FFD93D" strokeWidth="2" strokeLinecap="round">
        <line x1="35" y1="10" x2="35" y2="17" />
        <line x1="12" y1="35" x2="19" y2="35" />
        <line x1="18" y1="18" x2="23" y2="23" />
        <line x1="52" y1="18" x2="47" y2="23" />
      </g>
      <path d="M75 70H30C22.27 70 16 63.73 16 56C16 48.27 22.27 42 30 42C30.34 42 30.67 42.01 31 42.04C33.48 34.17 40.77 28.5 49.5 28.5C60.27 28.5 69 37.23 69 48C69 48.68 68.96 49.35 68.89 50H75C82.18 50 88 55.82 88 63C88 70.18 82.18 76 75 76" fill="white" stroke="#B0BEC5" strokeWidth="2" />
    </svg>
  ),
  '02n': ( // Few clouds night
    <svg className="w-24 h-24" viewBox="0 0 100 100" fill="none">
      <path d="M30 30C24.48 30 20 25.52 20 20C20 16.13 22.22 12.77 25.47 11.11C24.52 12.69 24 14.53 24 16.5C24 21.75 28.25 26 33.5 26C35.47 26 37.31 25.48 38.89 24.53C37.23 27.78 33.87 30 30 30Z" fill="#B0BEC5" stroke="#90A4AE" strokeWidth="1.5" />
      <path d="M75 70H30C22.27 70 16 63.73 16 56C16 48.27 22.27 42 30 42C30.34 42 30.67 42.01 31 42.04C33.48 34.17 40.77 28.5 49.5 28.5C60.27 28.5 69 37.23 69 48C69 48.68 68.96 49.35 68.89 50H75C82.18 50 88 55.82 88 63C88 70.18 82.18 76 75 76" fill="#E0E0E0" stroke="#B0BEC5" strokeWidth="2" />
    </svg>
  ),
  '03d': ( // Scattered clouds
    <svg className="w-24 h-24" viewBox="0 0 100 100" fill="none">
      <path d="M75 65H30C22.27 65 16 58.73 16 51C16 43.27 22.27 37 30 37C30.34 37 30.67 37.01 31 37.04C33.48 29.17 40.77 23.5 49.5 23.5C60.27 23.5 69 32.23 69 43C69 43.68 68.96 44.35 68.89 45H75C82.18 45 88 50.82 88 58C88 65.18 82.18 71 75 71" fill="white" stroke="#B0BEC5" strokeWidth="2" />
    </svg>
  ),
  '03n': ( // Scattered clouds night
    <svg className="w-24 h-24" viewBox="0 0 100 100" fill="none">
      <path d="M75 65H30C22.27 65 16 58.73 16 51C16 43.27 22.27 37 30 37C30.34 37 30.67 37.01 31 37.04C33.48 29.17 40.77 23.5 49.5 23.5C60.27 23.5 69 32.23 69 43C69 43.68 68.96 44.35 68.89 45H75C82.18 45 88 50.82 88 58C88 65.18 82.18 71 75 71" fill="#E0E0E0" stroke="#B0BEC5" strokeWidth="2" />
    </svg>
  ),
  '04d': ( // Broken clouds
    <svg className="w-24 h-24" viewBox="0 0 100 100" fill="none">
      <path d="M65 40H35C28.37 40 23 45.37 23 52C23 58.63 28.37 64 35 64H65C71.63 64 77 58.63 77 52C77 45.37 71.63 40 65 40Z" fill="#90A4AE" stroke="#78909C" strokeWidth="2" />
      <path d="M75 55H30C22.27 55 16 61.27 16 69C16 76.73 22.27 83 30 83H75C82.73 83 89 76.73 89 69C89 61.27 82.73 55 75 55Z" fill="white" stroke="#B0BEC5" strokeWidth="2" />
    </svg>
  ),
  '04n': ( // Broken clouds night
    <svg className="w-24 h-24" viewBox="0 0 100 100" fill="none">
      <path d="M65 40H35C28.37 40 23 45.37 23 52C23 58.63 28.37 64 35 64H65C71.63 64 77 58.63 77 52C77 45.37 71.63 40 65 40Z" fill="#78909C" stroke="#607D8B" strokeWidth="2" />
      <path d="M75 55H30C22.27 55 16 61.27 16 69C16 76.73 22.27 83 30 83H75C82.73 83 89 76.73 89 69C89 61.27 82.73 55 75 55Z" fill="#E0E0E0" stroke="#B0BEC5" strokeWidth="2" />
    </svg>
  ),
  '09d': ( // Shower rain
    <svg className="w-24 h-24" viewBox="0 0 100 100" fill="none">
      <path d="M75 50H30C22.27 50 16 56.27 16 64C16 71.73 22.27 78 30 78H75C82.73 78 89 71.73 89 64C89 56.27 82.73 50 75 50Z" fill="#90A4AE" stroke="#78909C" strokeWidth="2" />
      <line x1="30" y1="82" x2="25" y2="95" stroke="#4FC3F7" strokeWidth="2" strokeLinecap="round" />
      <line x1="45" y1="82" x2="40" y2="95" stroke="#4FC3F7" strokeWidth="2" strokeLinecap="round" />
      <line x1="60" y1="82" x2="55" y2="95" stroke="#4FC3F7" strokeWidth="2" strokeLinecap="round" />
      <line x1="75" y1="82" x2="70" y2="95" stroke="#4FC3F7" strokeWidth="2" strokeLinecap="round" />
    </svg>
  ),
  '09n': ( // Shower rain night
    <svg className="w-24 h-24" viewBox="0 0 100 100" fill="none">
      <path d="M75 50H30C22.27 50 16 56.27 16 64C16 71.73 22.27 78 30 78H75C82.73 78 89 71.73 89 64C89 56.27 82.73 50 75 50Z" fill="#78909C" stroke="#607D8B" strokeWidth="2" />
      <line x1="30" y1="82" x2="25" y2="95" stroke="#4FC3F7" strokeWidth="2" strokeLinecap="round" />
      <line x1="45" y1="82" x2="40" y2="95" stroke="#4FC3F7" strokeWidth="2" strokeLinecap="round" />
      <line x1="60" y1="82" x2="55" y2="95" stroke="#4FC3F7" strokeWidth="2" strokeLinecap="round" />
      <line x1="75" y1="82" x2="70" y2="95" stroke="#4FC3F7" strokeWidth="2" strokeLinecap="round" />
    </svg>
  ),
  '10d': ( // Rain day
    <svg className="w-24 h-24" viewBox="0 0 100 100" fill="none">
      <circle cx="30" cy="25" r="12" fill="#FFD93D" stroke="#F9A825" strokeWidth="2" />
      <path d="M70 55H35C27.27 55 21 61.27 21 69C21 76.73 27.27 83 35 83H70C77.73 83 84 76.73 84 69C84 61.27 77.73 55 70 55Z" fill="white" stroke="#B0BEC5" strokeWidth="2" />
      <line x1="35" y1="87" x2="30" y2="98" stroke="#4FC3F7" strokeWidth="2" strokeLinecap="round" />
      <line x1="52" y1="87" x2="47" y2="98" stroke="#4FC3F7" strokeWidth="2" strokeLinecap="round" />
      <line x1="69" y1="87" x2="64" y2="98" stroke="#4FC3F7" strokeWidth="2" strokeLinecap="round" />
    </svg>
  ),
  '10n': ( // Rain night
    <svg className="w-24 h-24" viewBox="0 0 100 100" fill="none">
      <path d="M70 55H35C27.27 55 21 61.27 21 69C21 76.73 27.27 83 35 83H70C77.73 83 84 76.73 84 69C84 61.27 77.73 55 70 55Z" fill="#E0E0E0" stroke="#B0BEC5" strokeWidth="2" />
      <line x1="35" y1="87" x2="30" y2="98" stroke="#4FC3F7" strokeWidth="2" strokeLinecap="round" />
      <line x1="52" y1="87" x2="47" y2="98" stroke="#4FC3F7" strokeWidth="2" strokeLinecap="round" />
      <line x1="69" y1="87" x2="64" y2="98" stroke="#4FC3F7" strokeWidth="2" strokeLinecap="round" />
    </svg>
  ),
  '11d': ( // Thunderstorm
    <svg className="w-24 h-24" viewBox="0 0 100 100" fill="none">
      <path d="M75 45H30C22.27 45 16 51.27 16 59C16 66.73 22.27 73 30 73H75C82.73 73 89 66.73 89 59C89 51.27 82.73 45 75 45Z" fill="#78909C" stroke="#607D8B" strokeWidth="2" />
      <path d="M55 73L45 85L55 85L45 100" stroke="#FFD93D" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="30" y1="77" x2="25" y2="88" stroke="#4FC3F7" strokeWidth="2" strokeLinecap="round" />
      <line x1="75" y1="77" x2="70" y2="88" stroke="#4FC3F7" strokeWidth="2" strokeLinecap="round" />
    </svg>
  ),
  '11n': ( // Thunderstorm night
    <svg className="w-24 h-24" viewBox="0 0 100 100" fill="none">
      <path d="M75 45H30C22.27 45 16 51.27 16 59C16 66.73 22.27 73 30 73H75C82.73 73 89 66.73 89 59C89 51.27 82.73 45 75 45Z" fill="#546E7A" stroke="#455A64" strokeWidth="2" />
      <path d="M55 73L45 85L55 85L45 100" stroke="#FFD93D" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="30" y1="77" x2="25" y2="88" stroke="#4FC3F7" strokeWidth="2" strokeLinecap="round" />
      <line x1="75" y1="77" x2="70" y2="88" stroke="#4FC3F7" strokeWidth="2" strokeLinecap="round" />
    </svg>
  ),
  '13d': ( // Snow
    <svg className="w-24 h-24" viewBox="0 0 100 100" fill="none">
      <path d="M75 50H30C22.27 50 16 56.27 16 64C16 71.73 22.27 78 30 78H75C82.73 78 89 71.73 89 64C89 56.27 82.73 50 75 50Z" fill="white" stroke="#B0BEC5" strokeWidth="2" />
      <circle cx="30" cy="88" r="3" fill="#90CAF9" />
      <circle cx="45" cy="92" r="2" fill="#90CAF9" />
      <circle cx="55" cy="86" r="3" fill="#90CAF9" />
      <circle cx="70" cy="90" r="2" fill="#90CAF9" />
      <circle cx="80" cy="85" r="2.5" fill="#90CAF9" />
    </svg>
  ),
  '13n': ( // Snow night
    <svg className="w-24 h-24" viewBox="0 0 100 100" fill="none">
      <path d="M75 50H30C22.27 50 16 56.27 16 64C16 71.73 22.27 78 30 78H75C82.73 78 89 71.73 89 64C89 56.27 82.73 50 75 50Z" fill="#E0E0E0" stroke="#B0BEC5" strokeWidth="2" />
      <circle cx="30" cy="88" r="3" fill="#90CAF9" />
      <circle cx="45" cy="92" r="2" fill="#90CAF9" />
      <circle cx="55" cy="86" r="3" fill="#90CAF9" />
      <circle cx="70" cy="90" r="2" fill="#90CAF9" />
      <circle cx="80" cy="85" r="2.5" fill="#90CAF9" />
    </svg>
  ),
  '50d': ( // Mist
    <svg className="w-24 h-24" viewBox="0 0 100 100" fill="none">
      <line x1="15" y1="35" x2="85" y2="35" stroke="#B0BEC5" strokeWidth="4" strokeLinecap="round" />
      <line x1="25" y1="50" x2="75" y2="50" stroke="#B0BEC5" strokeWidth="4" strokeLinecap="round" />
      <line x1="20" y1="65" x2="80" y2="65" stroke="#B0BEC5" strokeWidth="4" strokeLinecap="round" />
    </svg>
  ),
  '50n': ( // Mist night
    <svg className="w-24 h-24" viewBox="0 0 100 100" fill="none">
      <line x1="15" y1="35" x2="85" y2="35" stroke="#90A4AE" strokeWidth="4" strokeLinecap="round" />
      <line x1="25" y1="50" x2="75" y2="50" stroke="#90A4AE" strokeWidth="4" strokeLinecap="round" />
      <line x1="20" y1="65" x2="80" y2="65" stroke="#90A4AE" strokeWidth="4" strokeLinecap="round" />
    </svg>
  ),
};

const defaultIcon = (
  <svg className="w-24 h-24" viewBox="0 0 100 100" fill="none">
    <circle cx="50" cy="50" r="20" fill="#FFD93D" stroke="#F9A825" strokeWidth="2" />
  </svg>
);

interface CitySuggestion {
  name: string;
  country: string;
  state?: string;
  lat: number;
  lon: number;
}
// Coding-themed animated background component
const CodingBackground = () => {
  const codeSnippets = [
    'const weather = await fetch()',
    'if (temp > 25) { }',
    'function getWeather() { }',
    'let forecast = [];',
    'import React from "react"',
    '{ temperature, humidity }',
    'map((day) => day.temp)',
    'useState(null)',
    'useEffect(() => { })',
    'async/await',
    'API_KEY',
    'response.json()',
  ];

  const particles = Array.from({ length: 20 }, (_, i) => i);

  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none opacity-20">
      {/* Floating code snippets */}
      {codeSnippets.map((snippet, index) => (
        <motion.div
          key={`snippet-${index}`}
          className="absolute text-white/30 font-mono text-sm"
          initial={{
            x: Math.random() * window.innerWidth,
            y: Math.random() * window.innerHeight,
          }}
          animate={{
            x: [
              Math.random() * window.innerWidth,
              Math.random() * window.innerWidth,
              Math.random() * window.innerWidth,
            ],
            y: [
              Math.random() * window.innerHeight,
              Math.random() * window.innerHeight,
              Math.random() * window.innerHeight,
            ],
            opacity: [0.1, 0.3, 0.1],
          }}
          transition={{
            duration: 20 + Math.random() * 10,
            repeat: Infinity,
            ease: "linear",
            delay: index * 0.5,
          }}
        >
          {snippet}
        </motion.div>
      ))}

      {/* Floating particles */}
      {particles.map((particle) => (
        <motion.div
          key={`particle-${particle}`}
          className="absolute w-1 h-1 bg-white/40 rounded-full"
          initial={{
            x: Math.random() * window.innerWidth,
            y: window.innerHeight + 10,
          }}
          animate={{
            y: -10,
            x: Math.random() * window.innerWidth,
          }}
          transition={{
            duration: 10 + Math.random() * 10,
            repeat: Infinity,
            ease: "linear",
            delay: particle * 0.2,
          }}
        />
      ))}

      {/* Matrix-style vertical lines */}
      {Array.from({ length: 8 }, (_, i) => (
        <motion.div
          key={`line-${i}`}
          className="absolute w-px bg-gradient-to-b from-transparent via-white/20 to-transparent"
          style={{
            left: `${(i + 1) * 12}%`,
            height: '100%',
          }}
          animate={{
            opacity: [0.1, 0.3, 0.1],
          }}
          transition={{
            duration: 3 + i * 0.5,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      ))}
    </div>
  );
};

// Enhanced Cloud effect component
const CloudEffect = () => {
  const cloudPaths = [
    "M10 40 A15 15 0 0 1 25 25 A20 20 0 0 1 60 25 A15 15 0 0 1 85 40 A15 15 0 0 1 10 40",
    "M10 45 A20 20 0 0 1 40 30 A25 25 0 0 1 80 35 A15 15 0 0 1 95 50 A15 15 0 0 1 10 45",
    "M5 40 A15 15 0 0 1 20 20 A30 30 0 0 1 70 20 A20 20 0 0 1 95 45 A15 15 0 0 1 5 40",
  ];

  const clouds = Array.from({ length: 12 }, (_, i) => ({
    id: i,
    path: cloudPaths[i % cloudPaths.length],
    delay: i * 2.5,
    duration: 25 + Math.random() * 30,
    y: 5 + Math.random() * 70,
    scale: 0.4 + Math.random() * 1.8,
    opacity: 0.05 + Math.random() * 0.3,
    blur: Math.random() > 0.5 ? Math.random() * 4 : 0,
  }));

  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
      {clouds.map((cloud) => (
        <motion.div
          key={cloud.id}
          className="absolute text-white"
          initial={{ x: '-20%', y: `${cloud.y}%`, scale: cloud.scale, opacity: 0 }}
          animate={{
            x: '120%',
            opacity: [0, cloud.opacity, cloud.opacity, 0],
            y: [`${cloud.y}%`, `${cloud.y + (Math.random() * 10 - 5)}%`, `${cloud.y}%`]
          }}
          transition={{
            x: { duration: cloud.duration, repeat: Infinity, ease: "linear", delay: cloud.delay },
            opacity: { duration: cloud.duration, repeat: Infinity, ease: "linear", delay: cloud.delay },
            y: { duration: cloud.duration / 3, repeat: Infinity, ease: "easeInOut", delay: Math.random() * 5 }
          }}
          style={{ filter: `blur(${cloud.scale < 0.8 ? '6px' : cloud.blur + 'px'})` }}
        >
          <svg width={200 * cloud.scale} height={120 * cloud.scale} viewBox="0 0 100 60" fill="currentColor">
            <path d={cloud.path} />
          </svg>
        </motion.div>
      ))}
    </div>
  );
};

// Sun and Moon animation component
const SunMoonAnimation = ({ icon }: { icon: string }) => {
  const isDay = icon.includes('d');

  return (
    <div className="absolute top-10 right-10 pointer-events-none z-0">
      <motion.div
        animate={{
          rotate: [0, 360],
          scale: [1, 1.1, 1],
        }}
        transition={{
          rotate: { duration: 20, repeat: Infinity, ease: "linear" },
          scale: { duration: 4, repeat: Infinity, ease: "easeInOut" }
        }}
        className="relative"
      >
        {isDay ? (
          // Animated Sun
          <div className="relative">
            <motion.div
              className="w-32 h-32 bg-yellow-400 rounded-full blur-2xl opacity-50 absolute -inset-4"
              animate={{ opacity: [0.3, 0.6, 0.3] }}
              transition={{ duration: 3, repeat: Infinity }}
            />
            <svg className="w-24 h-24 text-yellow-400 drop-shadow-[0_0_15px_rgba(250,204,21,0.8)]" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 7c-2.76 0-5 2.24-5 5s2.24 5 5 5 5-2.24 5-5-2.24-5-5-5zM2 13h2c.55 0 1-.45 1-1s-.45-1-1-1H2c-.55 0-1 .45-1 1s.45 1 1 1zm18 0h2c.55 0 1-.45 1-1s-.45-1-1-1h-2c-.55 0-1 .45-1 1s.45 1 1 1zM11 2v2c0 .55.45 1 1 1s1-.45 1-1V2c0-.55-.45-1-1-1s-1 .45-1 1zm0 18v2c0 .55.45 1 1 1s1-.45 1-1v-2c0-.55-.45-1-1-1s-1 .45-1 1zM5.99 4.58a.996.996 0 00-1.41 0 .996.996 0 000 1.41l1.06 1.06c.39.39 1.03.39 1.41 0s.39-1.03 0-1.41L5.99 4.58zm12.37 12.37a.996.996 0 00-1.41 0 .996.996 0 000 1.41l1.06 1.06c.39.39 1.03.39 1.41 0s.39-1.03 0-1.41l-1.06-1.06zm1.06-10.96a.996.996 0 000-1.41.996.996 0 00-1.41 0l-1.06 1.06a.996.996 0 000 1.41c.39.39 1.03.39 1.41 0l1.06-1.06zM7.05 18.36a.996.996 0 000-1.41.996.996 0 00-1.41 0l-1.06 1.06a.996.996 0 000 1.41c.39.39 1.03.39 1.41 0l1.06-1.06z" />
            </svg>
          </div>
        ) : (
          // Animated Moon
          <div className="relative">
            <motion.div
              className="w-32 h-32 bg-indigo-200 rounded-full blur-2xl opacity-30 absolute -inset-4"
              animate={{ opacity: [0.2, 0.4, 0.2] }}
              transition={{ duration: 4, repeat: Infinity }}
            />
            <svg className="w-24 h-24 text-slate-200 drop-shadow-[0_0_15px_rgba(226,232,240,0.6)]" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12.12 2.01c1.17.05 2.27.35 3.25.86a.48.48 0 01.12.79c-.61.54-1.08 1.23-1.35 1.99a6.22 6.22 0 00.32 5.07c.84 1.77 2.45 2.92 4.29 3.27.24.04.38.3.26.51A9.97 9.97 0 0112 22C6.48 22 2 17.52 2 12c0-5.18 3.95-9.45 9.05-9.95.34-.03.69-.04 1.07-.04z" />
            </svg>
          </div>
        )}
      </motion.div>
    </div>
  );
};


export function App() {
  const [city, setCity] = useState('');
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [suggestions, setSuggestions] = useState<CitySuggestion[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [didYouMean, setDidYouMean] = useState<CitySuggestion[]>([]);
  const [forecast, setForecast] = useState<ForecastData | null>(null);


  // Using OpenWeatherMap API - free tier
  const API_KEY = '4d8fb5b93d4af21d66a2948710284366'; // Demo API key

  useEffect(() => {
    // Load recent searches from localStorage
    const saved = localStorage.getItem('recentSearches');
    if (saved) {
      setRecentSearches(JSON.parse(saved));
    }
    // Fetch weather for a default city
    fetchWeather('London');
  }, []);

  // Fetch city suggestions for autocomplete
  const fetchCitySuggestions = async (searchTerm: string) => {
    if (!searchTerm.trim() || searchTerm.length < 2) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }

    try {
      const response = await fetch(
        `https://api.openweathermap.org/geo/1.0/direct?q=${encodeURIComponent(searchTerm)}&limit=5&appid=${API_KEY}`
      );

      if (response.ok) {
        const data = await response.json();
        setSuggestions(data);
        setShowSuggestions(data.length > 0);
      }
    } catch (err) {
      console.error('Failed to fetch suggestions:', err);
    }
  };

  // Debounce function for autocomplete
  useEffect(() => {
    const timer = setTimeout(() => {
      if (city) {
        fetchCitySuggestions(city);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [city]);

  // Fetch similar cities when city is not found
  const fetchSimilarCities = async (searchCity: string) => {
    try {
      const response = await fetch(
        `https://api.openweathermap.org/geo/1.0/direct?q=${encodeURIComponent(searchCity)}&limit=5&appid=${API_KEY}`
      );

      if (response.ok) {
        const data = await response.json();
        if (data.length > 0) {
          setDidYouMean(data);
        }
      }
    } catch (err) {
      console.error('Failed to fetch similar cities:', err);
    }
  };

  // Fetch 7-day forecast
  const fetchForecast = async (lat: number, lon: number) => {
    try {
      const response = await fetch(
        `https://api.openweathermap.org/data/2.5/forecast/daily?lat=${lat}&lon=${lon}&cnt=7&appid=${API_KEY}&units=metric`
      );

      if (response.ok) {
        const data = await response.json();
        const forecastData: ForecastData = {
          daily: data.list.map((day: any) => ({
            date: new Date(day.dt * 1000).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }),
            temp_min: day.temp.min,
            temp_max: day.temp.max,
            temp_day: day.temp.day,
            description: day.weather[0].description,
            icon: day.weather[0].icon,
            humidity: day.humidity,
            wind_speed: Math.round(day.speed * 3.6),
            pop: Math.round(day.pop * 100),
          }))
        };
        setForecast(forecastData);
      }
    } catch (err) {
      console.error('Failed to fetch forecast:', err);
    }
  };


  const fetchWeather = async (searchCity: string) => {
    if (!searchCity.trim()) return;

    setLoading(true);
    setError('');
    setDidYouMean([]); // Clear previous suggestions
    setShowSuggestions(false); // Hide autocomplete

    try {
      const response = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(searchCity)}&appid=${API_KEY}&units=metric`
      );

      if (!response.ok) {
        if (response.status === 404) {
          // Fetch similar cities for "Did you mean?" suggestions
          await fetchSimilarCities(searchCity);
          throw new Error('City not found. Please check the spelling or try one of the suggestions below.');
        }
        throw new Error('Failed to fetch weather data. Please try again.');
      }

      const data = await response.json();

      const weatherData: WeatherData = {
        name: data.name,
        country: data.sys.country,
        temp: data.main.temp,
        feels_like: data.main.feels_like,
        humidity: data.main.humidity,
        description: data.weather[0].description,
        icon: data.weather[0].icon,
        wind_speed: Math.round(data.wind.speed * 3.6), // Convert m/s to km/h
        pressure: data.main.pressure,
        visibility: Math.round(data.visibility / 1000), // Convert to km
        temp_min: data.main.temp_min,
        temp_max: data.main.temp_max,
      };

      setWeather(weatherData);

      // Fetch 7-day forecast using coordinates
      if (data.coord) {
        await fetchForecast(data.coord.lat, data.coord.lon);
      }

      // Update recent searches
      const updatedSearches = [
        searchCity,
        ...recentSearches.filter(s => s.toLowerCase() !== searchCity.toLowerCase())
      ].slice(0, 5);
      setRecentSearches(updatedSearches);
      localStorage.setItem('recentSearches', JSON.stringify(updatedSearches));

    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      setWeather(null);
    } finally {
      setLoading(false);
    }
  };

  const handleSuggestionClick = (suggestion: CitySuggestion) => {
    setCity('');
    setShowSuggestions(false);
    setSuggestions([]);
    setDidYouMean([]);
    fetchWeather(suggestion.name);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchWeather(city);
    setCity('');
  };

  const getBackgroundGradient = () => {
    if (!weather) return 'from-blue-400 via-blue-500 to-blue-600';

    const icon = weather.icon;
    if (icon.includes('n')) {
      return 'from-slate-800 via-slate-900 to-indigo-950';
    }
    if (icon.includes('01') || icon.includes('02')) {
      return 'from-sky-400 via-blue-500 to-blue-600';
    }
    if (icon.includes('09') || icon.includes('10')) {
      return 'from-slate-500 via-slate-600 to-slate-700';
    }
    if (icon.includes('11')) {
      return 'from-slate-700 via-slate-800 to-slate-900';
    }
    if (icon.includes('13')) {
      return 'from-slate-200 via-blue-200 to-slate-300';
    }
    return 'from-blue-400 via-blue-500 to-blue-600';
  };

  const getTextColor = () => {
    if (!weather) return 'text-white';
    const icon = weather.icon;
    if (icon.includes('13') && !icon.includes('n')) {
      return 'text-slate-800';
    }
    return 'text-white';
  };
  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        duration: 0.6,
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.5,
        ease: [0.22, 1, 0.36, 1] as any
      }
    }
  };

  const cardVariants = {
    hidden: { opacity: 0, scale: 0.9, y: 30 },
    visible: {
      opacity: 1,
      scale: 1,
      y: 0,
      transition: {
        duration: 0.6,
        ease: [0.22, 1, 0.36, 1] as any
      }
    },
    exit: {
      opacity: 0,
      scale: 0.95,
      transition: {
        duration: 0.3
      }
    }
  };

  const gridVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.08,
        delayChildren: 0.2
      }
    }
  };

  const gridItemVariants = {
    hidden: { opacity: 0, y: 20, scale: 0.9 },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: {
        duration: 0.4,
        ease: [0.22, 1, 0.36, 1] as any
      }
    }
  };

  return (
    <motion.div
      className={`min-h-screen bg-gradient-to-br ${getBackgroundGradient()} ${getTextColor()} transition-all duration-700 relative`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.8 }}
    >
      {/* Animated Coding Background */}
      <CodingBackground />

      {/* Dynamic Weather Effects */}
      <AnimatePresence>
        {weather && weather.icon.match(/02|03|04/) && <CloudEffect key="cloud-effect" />}
      </AnimatePresence>

      <motion.div
        className="container mx-auto px-4 py-8 max-w-4xl relative z-10"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {/* Header */}
        <motion.div className="text-center mb-8" variants={itemVariants}>
          <motion.h1
            className="text-4xl font-bold mb-2 drop-shadow-lg"
            initial={{ opacity: 0, y: -30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            Weather App
          </motion.h1>
          <motion.p
            className="opacity-80"
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.8 }}
            transition={{ duration: 0.6, delay: 0.4 }}
          >
            Check the weather anywhere in the world
          </motion.p>
        </motion.div>

        {/* Search Form */}
        <motion.form
          onSubmit={handleSubmit}
          className="mb-6"
          variants={itemVariants}
        >
          <div className="flex gap-2">
            <div className="relative flex-1">
              <motion.input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Enter city name..."
                className="w-full px-4 py-3 pl-12 rounded-xl bg-white/20 backdrop-blur-md border border-white/30 placeholder-white/60 text-inherit focus:outline-none focus:ring-2 focus:ring-white/50 transition-all"
                whileFocus={{ scale: 1.02 }}
                transition={{ duration: 0.2 }}
              />
              <svg
                className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 opacity-60"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <motion.button
              type="submit"
              disabled={loading}
              className="px-6 py-3 bg-white/20 backdrop-blur-md border border-white/30 rounded-xl hover:bg-white/30 transition-all disabled:opacity-50 font-medium"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              {loading ? (
                <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
              ) : (
                'Search'
              )}
            </motion.button>
          </div>

          {/* Autocomplete Suggestions Dropdown */}
          <AnimatePresence>
            {showSuggestions && suggestions.length > 0 && (
              <motion.div
                className="absolute left-0 right-0 mt-2 bg-white/20 backdrop-blur-md border border-white/30 rounded-xl overflow-hidden shadow-xl z-10"
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
              >
                {suggestions.map((suggestion, index) => (
                  <motion.button
                    key={`${suggestion.name}-${suggestion.country}-${index}`}
                    type="button"
                    onClick={() => handleSuggestionClick(suggestion)}
                    className="w-full px-4 py-3 text-left hover:bg-white/20 transition-colors border-b border-white/10 last:border-b-0"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                    whileHover={{ x: 5 }}
                  >
                    <div className="font-medium">
                      {suggestion.name}
                      {suggestion.state && `, ${suggestion.state}`}
                    </div>
                    <div className="text-sm opacity-70">{suggestion.country}</div>
                  </motion.button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </motion.form>

        {/* "Did You Mean?" Suggestions */}
        <AnimatePresence>
          {didYouMean.length > 0 && error && (
            <motion.div
              className="mb-6 p-4 bg-white/10 backdrop-blur-md border border-white/30 rounded-xl"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
            >
              <p className="mb-3 font-medium opacity-90">Did you mean:</p>
              <div className="flex flex-wrap gap-2">
                {didYouMean.map((suggestion, index) => (
                  <motion.button
                    key={`${suggestion.name}-${suggestion.country}-${index}`}
                    onClick={() => handleSuggestionClick(suggestion)}
                    className="px-4 py-2 bg-white/20 backdrop-blur-sm rounded-lg hover:bg-white/30 transition-all text-left"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: index * 0.05 }}
                    whileHover={{ scale: 1.05, y: -2 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <div className="font-medium">
                      {suggestion.name}
                      {suggestion.state && `, ${suggestion.state}`}
                    </div>
                    <div className="text-xs opacity-70">{suggestion.country}</div>
                  </motion.button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Recent Searches */}
        <AnimatePresence>
          {recentSearches.length > 0 && (
            <motion.div
              className="mb-6 flex flex-wrap gap-2"
              variants={itemVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
            >
              <span className="opacity-60 text-sm self-center">Recent:</span>
              {recentSearches.map((search, index) => (
                <motion.button
                  key={search}
                  onClick={() => fetchWeather(search)}
                  className="px-3 py-1 text-sm bg-white/10 backdrop-blur-sm rounded-full hover:bg-white/20 transition-all"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  whileHover={{ scale: 1.1, y: -2 }}
                  whileTap={{ scale: 0.95 }}
                >
                  {search}
                </motion.button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Error Message */}
        <AnimatePresence>
          {error && (
            <motion.div
              className="mb-6 p-4 bg-red-500/20 backdrop-blur-md border border-red-400/30 rounded-xl text-center"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
            >
              <p>{error}</p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Weather Card */}
        <AnimatePresence mode="wait">
          {weather && !loading && (
            <motion.div
              key={weather.name}
              className="bg-white/10 backdrop-blur-md border border-white/20 rounded-3xl p-6 shadow-2xl relative overflow-hidden"
              variants={cardVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
            >
              {/* Sun/Moon Background Animation */}
              <SunMoonAnimation icon={weather.icon} />

              {/* Location */}
              <motion.div
                className="text-center mb-6"
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                <h2 className="text-3xl font-bold">{weather.name}, {weather.country}</h2>
                <p className="text-lg capitalize opacity-80">{weather.description}</p>
              </motion.div>

              {/* Main Weather Display */}
              <motion.div
                className="flex items-center justify-center gap-4 mb-8"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.3, duration: 0.5 }}
              >
                <motion.div
                  className="flex-shrink-0"
                  animate={{
                    y: [0, -10, 0],
                  }}
                  transition={{
                    duration: 3,
                    repeat: Infinity,
                    ease: "easeInOut"
                  }}
                >
                  {weatherIcons[weather.icon] || defaultIcon}
                </motion.div>
                <div className="text-center">
                  <motion.div
                    className="text-7xl font-light"
                    initial={{ opacity: 0, scale: 0.5 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.4, type: "spring", stiffness: 100 }}
                  >
                    {weather.temp.toFixed(1)}Â°C
                  </motion.div>
                  <motion.div
                    className="text-sm opacity-70"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 0.7 }}
                    transition={{ delay: 0.5 }}
                  >
                    Feels like {weather.feels_like.toFixed(1)}Â°C
                  </motion.div>
                </div>
              </motion.div>

              {/* Temperature Range */}
              <motion.div
                className="flex justify-center gap-8 mb-8"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
              >
                <motion.div
                  className="flex items-center gap-2"
                  whileHover={{ scale: 1.1, y: -3 }}
                >
                  <svg className="w-5 h-5 opacity-70" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
                  </svg>
                  <span>High: {weather.temp_max.toFixed(1)}Â°C</span>
                </motion.div>
                <motion.div
                  className="flex items-center gap-2"
                  whileHover={{ scale: 1.1, y: -3 }}
                >
                  <svg className="w-5 h-5 opacity-70" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                  <span>Low: {weather.temp_min.toFixed(1)}Â°C</span>
                </motion.div>
              </motion.div>

              {/* Weather Details Grid */}
              <motion.div
                className="grid grid-cols-2 md:grid-cols-4 gap-4"
                variants={gridVariants}
                initial="hidden"
                animate="visible"
              >
                {/* Humidity */}
                <motion.div
                  className="bg-white/10 rounded-2xl p-4 text-center"
                  variants={gridItemVariants}
                  whileHover={{ scale: 1.05, y: -5 }}
                  transition={{ type: "spring", stiffness: 300 }}
                >
                  <svg className="w-8 h-8 mx-auto mb-2 opacity-70" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
                  </svg>
                  <div className="text-2xl font-semibold">{weather.humidity}%</div>
                  <div className="text-sm opacity-70">Humidity</div>
                </motion.div>

                {/* Wind Speed */}
                <motion.div
                  className="bg-white/10 rounded-2xl p-4 text-center"
                  variants={gridItemVariants}
                  whileHover={{ scale: 1.05, y: -5 }}
                  transition={{ type: "spring", stiffness: 300 }}
                >
                  <motion.svg
                    className="w-8 h-8 mx-auto mb-2 opacity-70"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    animate={{ x: [0, 3, 0] }}
                    transition={{ duration: 2, repeat: Infinity }}
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                  </motion.svg>
                  <div className="text-2xl font-semibold">{weather.wind_speed}</div>
                  <div className="text-sm opacity-70">km/h Wind</div>
                </motion.div>

                {/* Pressure */}
                <motion.div
                  className="bg-white/10 rounded-2xl p-4 text-center"
                  variants={gridItemVariants}
                  whileHover={{ scale: 1.05, y: -5 }}
                  transition={{ type: "spring", stiffness: 300 }}
                >
                  <svg className="w-8 h-8 mx-auto mb-2 opacity-70" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                  <div className="text-2xl font-semibold">{weather.pressure}</div>
                  <div className="text-sm opacity-70">hPa Pressure</div>
                </motion.div>

                {/* Visibility */}
                <motion.div
                  className="bg-white/10 rounded-2xl p-4 text-center"
                  variants={gridItemVariants}
                  whileHover={{ scale: 1.05, y: -5 }}
                  transition={{ type: "spring", stiffness: 300 }}
                >
                  <svg className="w-8 h-8 mx-auto mb-2 opacity-70" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                  <div className="text-2xl font-semibold">{weather.visibility}</div>
                  <div className="text-sm opacity-70">km Visibility</div>
                </motion.div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* 7-Day Forecast */}
        <AnimatePresence>
          {forecast && forecast.daily.length > 0 && !loading && (
            <motion.div
              className="mt-6"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              transition={{ delay: 0.3 }}
            >
              <motion.h3
                className="text-2xl font-bold mb-4 text-center"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.4 }}
              >
                7-Day Forecast
              </motion.h3>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {forecast.daily.map((day, index) => (
                  <motion.div
                    key={`forecast-${index}`}
                    className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-4 hover:bg-white/15 transition-all"
                    initial={{ opacity: 0, y: 20, scale: 0.9 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ delay: 0.5 + index * 0.1 }}
                    whileHover={{ scale: 1.03, y: -5 }}
                  >
                    {/* Date */}
                    <div className="text-center mb-3">
                      <div className="font-semibold text-lg">{day.date}</div>
                    </div>

                    {/* Weather Icon */}
                    <div className="flex justify-center mb-3">
                      <motion.div
                        className="scale-75"
                        animate={{ y: [0, -5, 0] }}
                        transition={{
                          duration: 2,
                          repeat: Infinity,
                          ease: "easeInOut",
                          delay: index * 0.2,
                        }}
                      >
                        {weatherIcons[day.icon] || defaultIcon}
                      </motion.div>
                    </div>

                    {/* Description */}
                    <div className="text-center capitalize text-sm opacity-80 mb-3">
                      {day.description}
                    </div>

                    {/* Temperature Range */}
                    <div className="flex justify-center gap-4 mb-3">
                      <div className="text-center">
                        <div className="text-xs opacity-70">High</div>
                        <div className="text-xl font-bold">{day.temp_max.toFixed(1)}Â°</div>
                      </div>
                      <div className="text-center">
                        <div className="text-xs opacity-70">Low</div>
                        <div className="text-xl font-bold">{day.temp_min.toFixed(1)}Â°</div>
                      </div>
                    </div>

                    {/* Additional Details */}
                    <div className="grid grid-cols-3 gap-2 text-xs">
                      {/* Humidity */}
                      <div className="text-center bg-white/10 rounded-lg p-2">
                        <div className="opacity-70 mb-1">ðŸ’§</div>
                        <div className="font-semibold">{day.humidity}%</div>
                      </div>

                      {/* Wind */}
                      <div className="text-center bg-white/10 rounded-lg p-2">
                        <div className="opacity-70 mb-1">ðŸ’¨</div>
                        <div className="font-semibold">{day.wind_speed} km/h</div>
                      </div>

                      {/* Precipitation */}
                      <div className="text-center bg-white/10 rounded-lg p-2">
                        <div className="opacity-70 mb-1">ðŸŒ§ï¸</div>
                        <div className="font-semibold">{day.pop}%</div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Loading State */}
        <AnimatePresence>
          {loading && (
            <motion.div
              className="bg-white/10 backdrop-blur-md border border-white/20 rounded-3xl p-12 text-center"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
            >
              <motion.svg
                className="w-16 h-16 mx-auto opacity-70"
                fill="none"
                viewBox="0 0 24 24"
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
              >
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </motion.svg>
              <motion.p
                className="mt-4 text-lg"
                animate={{ opacity: [0.5, 1, 0.5] }}
                transition={{ duration: 1.5, repeat: Infinity }}
              >
                Loading weather data...
              </motion.p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Footer */}
        <motion.footer
          className="mt-8 text-center opacity-60 text-sm"
          variants={itemVariants}
        >
          <p>Powered by OpenWeatherMap API</p>
        </motion.footer>
      </motion.div>
    </motion.div>
  );
}
