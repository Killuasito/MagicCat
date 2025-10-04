import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  FaChevronRight, 
  FaRedo, 
  FaMagic,
  FaStar,
  FaBolt,
  FaPlus,
  FaMinus,
  FaHistory,
  FaCog,
  FaShare,
  FaTrash,
  FaHeart,
  FaChartBar,
  FaDice,
  FaUtensils,
  FaFilm,
  FaTshirt,
  FaGamepad,
  FaCrown,
  FaBalanceScale,
  FaRocket,
  FaLink,
  FaDownload,
  FaBars,
  FaTimes
} from "react-icons/fa";
import { IoSparkles } from "react-icons/io5";
import { BiTargetLock } from "react-icons/bi";
import catGenie from './assets/cat-genie.png';

function App() {
  const [options, setOptions] = useState(["", ""]);
  const [optionWeights, setOptionWeights] = useState([50, 50]);
  const [result, setResult] = useState(null);
  const [isSelecting, setIsSelecting] = useState(false);
  const [history, setHistory] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [statistics, setStatistics] = useState({});
  const [showHistory, setShowHistory] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showFavorites, setShowFavorites] = useState(false);
  const [showStats, setShowStats] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const [animationSpeed, setAnimationSpeed] = useState(2500);
  const [theme, setTheme] = useState('purple');
  const [selectionMode, setSelectionMode] = useState('normal');
  const [animationStyle, setAnimationStyle] = useState('dice');
  const [currentCategory, setCurrentCategory] = useState('custom');
  const [eliminationStage, setEliminationStage] = useState([]);
  const [isEliminating, setIsEliminating] = useState(false);

  const themes = {
    purple: 'from-purple-900 via-blue-900 to-indigo-900',
    green: 'from-green-900 via-emerald-900 to-teal-900',
    red: 'from-red-900 via-pink-900 to-rose-900',
    orange: 'from-orange-900 via-amber-900 to-yellow-900'
  };

  const speedOptions = [
    { value: 1000, label: 'Rápida (1s)' },
    { value: 2500, label: 'Normal (2.5s)' },
    { value: 4000, label: 'Lenta (4s)' }
  ];

  const categories = {
    custom: { name: 'Personalizado', icon: FaMagic, suggestions: [] },
    food: { name: 'Onde comer?', icon: FaUtensils, suggestions: ['Pizza', 'Hambúrguer', 'Sushi', 'Comida caseira'] },
    movies: { name: 'O que assistir?', icon: FaFilm, suggestions: ['Ação', 'Comédia', 'Drama', 'Terror'] },
    clothes: { name: 'Que roupa usar?', icon: FaTshirt, suggestions: ['Casual', 'Formal', 'Esportivo', 'Confortável'] },
    activities: { name: 'O que fazer?', icon: FaGamepad, suggestions: ['Exercitar', 'Ler', 'Jogos', 'Passear'] }
  };

  const animationStyles = [
    { value: 'dice', label: 'Dados', icon: FaDice },
    { value: 'roulette', label: 'Roleta', icon: FaCrown },
    { value: 'cards', label: 'Cartas', icon: FaBolt },
    { value: 'elimination', label: 'Eliminação', icon: FaBalanceScale }
  ];

  // Load data from localStorage on mount
  useEffect(() => {
    const savedHistory = localStorage.getItem('choiceHistory');
    const savedSettings = localStorage.getItem('choiceSettings');
    const savedFavorites = localStorage.getItem('choiceFavorites');
    const savedStats = localStorage.getItem('choiceStatistics');
    
    if (savedHistory) setHistory(JSON.parse(savedHistory));
    if (savedFavorites) setFavorites(JSON.parse(savedFavorites));
    if (savedStats) setStatistics(JSON.parse(savedStats));
    
    if (savedSettings) {
      const settings = JSON.parse(savedSettings);
      setAnimationSpeed(settings.animationSpeed ?? 2500);
      setTheme(settings.theme ?? 'purple');
      setSelectionMode(settings.selectionMode ?? 'normal');
      setAnimationStyle(settings.animationStyle ?? 'dice');
    }
  }, []);

  // Save settings to localStorage
  useEffect(() => {
    const settings = { animationSpeed, theme, selectionMode, animationStyle };
    localStorage.setItem('choiceSettings', JSON.stringify(settings));
  }, [animationSpeed, theme, selectionMode, animationStyle]);

  const updateStatistics = (choice) => {
    const newStats = { ...statistics };
    newStats[choice] = (newStats[choice] || 0) + 1;
    setStatistics(newStats);
    localStorage.setItem('choiceStatistics', JSON.stringify(newStats));
  };

  const handleWeightedSelect = (validOptions) => {
    const totalWeight = optionWeights.reduce((sum, weight) => sum + weight, 0);
    const random = Math.random() * totalWeight;
    let currentWeight = 0;
    
    for (let i = 0; i < validOptions.length; i++) {
      currentWeight += optionWeights[i];
      if (random <= currentWeight) {
        return validOptions[i];
      }
    }
    return validOptions[validOptions.length - 1];
  };

  const handleEliminationMode = async (validOptions) => {
    setIsEliminating(true);
    const rounds = [...validOptions];
    
    while (rounds.length > 1) {
      setEliminationStage([...rounds]);
      await new Promise(resolve => setTimeout(resolve, animationSpeed / 2));
      
      const eliminateIndex = Math.floor(Math.random() * rounds.length);
      rounds.splice(eliminateIndex, 1);
    }
    
    setIsEliminating(false);
    setEliminationStage([]);
    return rounds[0];
  };

  const handleSelect = async () => {
    const validOptions = options.filter(opt => opt.trim());
    
    if (validOptions.length < 2) {
      alert("Por favor, insira pelo menos duas opções!");
      return;
    }

    setIsSelecting(true);
    setResult(null);

    let choice;
    
    if (animationStyle === 'elimination' && validOptions.length > 2) {
      choice = await handleEliminationMode(validOptions);
    } else {
      await new Promise(resolve => setTimeout(resolve, animationSpeed));
      
      if (selectionMode === 'weighted') {
        choice = handleWeightedSelect(validOptions);
      } else {
        choice = validOptions[Math.floor(Math.random() * validOptions.length)];
      }
    }

    setResult(choice);
    setIsSelecting(false);
    updateStatistics(choice);
    
    // Add to history
    const newHistoryItem = {
      id: Date.now(),
      options: [...validOptions],
      result: choice,
      timestamp: new Date().toLocaleString(),
      mode: selectionMode,
      style: animationStyle
    };
    
    const newHistory = [newHistoryItem, ...history].slice(0, 20);
    setHistory(newHistory);
    localStorage.setItem('choiceHistory', JSON.stringify(newHistory));
  };

  const handleReset = () => {
    setOptions(["", ""]);
    setOptionWeights([50, 50]);
    setResult(null);
    setIsSelecting(false);
    setEliminationStage([]);
    setIsEliminating(false);
  };

  const addOption = () => {
    if (options.length < 8) {
      setOptions([...options, ""]);
      setOptionWeights([...optionWeights, 50]);
    }
  };

  const removeOption = (index) => {
    if (options.length > 2) {
      const newOptions = options.filter((_, i) => i !== index);
      const newWeights = optionWeights.filter((_, i) => i !== index);
      setOptions(newOptions);
      setOptionWeights(newWeights);
    }
  };

  const updateOption = (index, value) => {
    const newOptions = [...options];
    newOptions[index] = value;
    setOptions(newOptions);
  };

  const updateWeight = (index, weight) => {
    const newWeights = [...optionWeights];
    newWeights[index] = weight;
    setOptionWeights(newWeights);
  };

  const saveFavorite = () => {
    const validOptions = options.filter(opt => opt.trim());
    if (validOptions.length < 2) return;
    
    const favoriteName = prompt("Nome para esta combinação:");
    if (!favoriteName) return;
    
    const newFavorite = {
      id: Date.now(), 
      name: favoriteName,
      options: [...validOptions],
      category: currentCategory,
      created: new Date().toLocaleString()
    };
    
    const newFavorites = [newFavorite, ...favorites];
    setFavorites(newFavorites);
    localStorage.setItem('choiceFavorites', JSON.stringify(newFavorites));
  };

  const loadFavorite = (favorite) => {
    setOptions([...favorite.options, ...Array(Math.max(0, 2 - favorite.options.length)).fill("")]);
    setOptionWeights(Array(favorite.options.length).fill(50));
    setCurrentCategory(favorite.category);
    setShowFavorites(false);
  };

  const deleteFavorite = (id) => {
    const newFavorites = favorites.filter(fav => fav.id !== id);
    setFavorites(newFavorites);
    localStorage.setItem('choiceFavorites', JSON.stringify(newFavorites));
  };

  const loadCategory = (categoryKey) => {
    const category = categories[categoryKey];
    if (category.suggestions.length > 0) {
      setOptions([...category.suggestions]);
      setOptionWeights(Array(category.suggestions.length).fill(50));
    }
    setCurrentCategory(categoryKey);
  };

  const exportData = () => {
    const data = {
      history,
      favorites,
      statistics,
      settings: { animationSpeed, theme, selectionMode, animationStyle }
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'magic-cat-data.json';
    a.click();
  };

  const repeatLastChoice = (historyItem) => {
    setOptions([...historyItem.options, ...Array(Math.max(0, 2 - historyItem.options.length)).fill("")]);
    setOptionWeights(Array(historyItem.options.length).fill(50));
    setSelectionMode(historyItem.mode || 'normal');
    setAnimationStyle(historyItem.style || 'dice');
    setShowHistory(false);
  };

  const clearHistory = () => {
    setHistory([]);
    localStorage.removeItem('choiceHistory');
  };

  const clearStats = () => {
    setStatistics({});
    localStorage.removeItem('choiceStatistics');
  };

  const shareResult = () => {
    if (result) {
      const text = `🎯 Magic Cat escolheu: "${result}" entre as opções: ${options.filter(opt => opt.trim()).join(', ')}`;
      if (navigator.share) {
        navigator.share({ text });
      } else {
        navigator.clipboard.writeText(text);
        alert("Resultado copiado para a área de transferência!");
      }
    }
  };

  return (
    <div className={`min-h-screen bg-gradient-to-br ${themes[theme]} flex items-center justify-center p-4 relative overflow-hidden`}>
      
      {/* Background Decorations */}
      <motion.div
        className="absolute inset-0"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 2 }}
      >
        {/* Existing background animations */}
        <motion.div
          className="absolute top-1/4 left-1/4 w-64 h-64 bg-purple-500 rounded-full mix-blend-multiply filter blur-xl opacity-20"
          animate={{
            scale: [1, 1.2, 1],
            rotate: [0, 180, 360],
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        />
        <motion.div
          className="absolute top-3/4 right-1/4 w-64 h-64 bg-blue-500 rounded-full mix-blend-multiply filter blur-xl opacity-20"
          animate={{
            scale: [1.2, 1, 1.2],
            rotate: [360, 180, 0],
          }}
          transition={{
            duration: 10,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        />
        <motion.div
          className="absolute bottom-1/4 left-1/3 w-64 h-64 bg-indigo-500 rounded-full mix-blend-multiply filter blur-xl opacity-20"
          animate={{
            scale: [1, 1.3, 1],
            x: [0, 50, 0],
          }}
          transition={{
            duration: 12,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        />
      </motion.div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {showMobileMenu && (
          <motion.div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 md:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowMobileMenu(false)}
          >
            <motion.div
              className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 w-64 border border-white/20"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="space-y-3">
                <button
                  onClick={() => {
                    setShowHistory(true);
                    setShowMobileMenu(false);
                  }}
                  className="w-full flex items-center p-3 text-white/70 hover:text-white hover:bg-white/10 rounded-lg transition-all duration-200"
                >
                  <FaHistory className="w-5 h-5 mr-3" />
                  Histórico
                </button>
                
                <button
                  onClick={() => {
                    setShowFavorites(true);
                    setShowMobileMenu(false);
                  }}
                  className="w-full flex items-center p-3 text-white/70 hover:text-white hover:bg-white/10 rounded-lg transition-all duration-200"
                >
                  <FaHeart className="w-5 h-5 mr-3" />
                  Favoritos
                </button>
                
                <button
                  onClick={() => {
                    setShowStats(true);
                    setShowMobileMenu(false);
                  }}
                  className="w-full flex items-center p-3 text-white/70 hover:text-white hover:bg-white/10 rounded-lg transition-all duration-200"
                >
                  <FaChartBar className="w-5 h-5 mr-3" />
                  Estatísticas
                </button>
                
                <hr className="border-white/20" />
                
                <button
                  onClick={() => {
                    setShowSettings(true);
                    setShowMobileMenu(false);
                  }}
                  className="w-full flex items-center p-3 text-white/70 hover:text-white hover:bg-white/10 rounded-lg transition-all duration-200"
                >
                  <FaCog className="w-5 h-5 mr-3" />
                  Configurações
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Settings Panel */}
      <AnimatePresence>
        {showSettings && (
          <motion.div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowSettings(false)}
          >
            <motion.div
              className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 max-w-md w-full max-h-96 overflow-y-auto border border-white/20"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              <h3 className="text-xl font-bold text-white mb-4 flex items-center">
                <FaCog className="mr-2" /> Configurações
              </h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm text-gray-300 mb-2">Modo de Seleção</label>
                  <div className="space-y-2">
                    <button
                      onClick={() => setSelectionMode('normal')}
                      className={`w-full p-3 rounded-lg text-left transition-all duration-200 ${
                        selectionMode === 'normal'
                          ? 'bg-purple-600 text-white border border-purple-400'
                          : 'bg-white/10 text-gray-300 border border-white/30 hover:bg-white/20'
                      }`}
                    >
                      Normal (Aleatório)
                    </button>
                    <button
                      onClick={() => setSelectionMode('weighted')}
                      className={`w-full p-3 rounded-lg text-left transition-all duration-200 ${
                        selectionMode === 'weighted'
                          ? 'bg-purple-600 text-white border border-purple-400'
                          : 'bg-white/10 text-gray-300 border border-white/30 hover:bg-white/20'
                      }`}
                    >
                      Com Pesos (Probabilidades)
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-sm text-gray-300 mb-2">Estilo de Animação</label>
                  <div className="grid grid-cols-2 gap-2">
                    {animationStyles.map((style) => (
                      <button
                        key={style.value}
                        onClick={() => setAnimationStyle(style.value)}
                        className={`p-3 rounded-lg text-center transition-all duration-200 ${
                          animationStyle === style.value
                            ? 'bg-purple-600 text-white border border-purple-400'
                            : 'bg-white/10 text-gray-300 border border-white/30 hover:bg-white/20'
                        }`}
                      >
                        <style.icon className="mx-auto mb-1" />
                        <div className="text-xs">{style.label}</div>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm text-gray-300 mb-2">Velocidade da Animação</label>
                  <div className="space-y-2">
                    {speedOptions.map((speed) => (
                      <button
                        key={speed.value}
                        onClick={() => setAnimationSpeed(speed.value)}
                        className={`w-full p-3 rounded-lg text-left transition-all duration-200 ${
                          animationSpeed === speed.value
                            ? 'bg-purple-600 text-white border border-purple-400'
                            : 'bg-white/10 text-gray-300 border border-white/30 hover:bg-white/20'
                        }`}
                      >
                        {speed.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm text-gray-300 mb-2">Tema</label>
                  <div className="grid grid-cols-2 gap-2">
                    {Object.entries(themes).map(([key, gradient]) => (
                      <button
                        key={key}
                        onClick={() => setTheme(key)}
                        className={`p-3 rounded-lg bg-gradient-to-r ${gradient} ${theme === key ? 'ring-2 ring-white' : ''}`}
                      >
                        <span className="text-white text-sm capitalize">{key}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  onClick={exportData}
                  className="w-full p-3 bg-blue-600/20 hover:bg-blue-600/30 text-blue-400 rounded-lg border border-blue-400/30 flex items-center justify-center"
                >
                  <FaDownload className="mr-2" /> Exportar Dados
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Statistics Panel */}
      <AnimatePresence>
        {showStats && (
          <motion.div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowStats(false)}
          >
            <motion.div
              className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 max-w-md w-full max-h-96 overflow-y-auto border border-white/20"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-bold text-white flex items-center">
                  <FaChartBar className="mr-2" /> Estatísticas
                </h3>
                <button
                  onClick={clearStats}
                  className="text-red-400 hover:text-red-300"
                >
                  <FaTrash />
                </button>
              </div>
              
              {Object.keys(statistics).length === 0 ? (
                <p className="text-gray-400 text-center">Nenhuma estatística ainda</p>
              ) : (
                <div className="space-y-3">
                  {Object.entries(statistics)
                    .sort(([,a], [,b]) => b - a)
                    .map(([option, count]) => (
                    <div key={option} className="bg-white/5 rounded-lg p-3">
                      <div className="flex justify-between items-center">
                        <span className="text-white font-medium truncate">{option}</span>
                        <span className="text-purple-400 font-bold">{count}x</span>
                      </div>
                      <div className="w-full bg-white/10 rounded-full h-2 mt-2">
                        <div 
                          className="bg-gradient-to-r from-purple-500 to-blue-500 h-2 rounded-full"
                          style={{ 
                            width: `${(count / Math.max(...Object.values(statistics))) * 100}%` 
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Favorites Panel */}
      <AnimatePresence>
        {showFavorites && (
          <motion.div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowFavorites(false)}
          >
            <motion.div
              className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 max-w-md w-full max-h-96 overflow-y-auto border border-white/20"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              <h3 className="text-xl font-bold text-white mb-4 flex items-center">
                <FaHeart className="mr-2" /> Favoritos
              </h3>
              
              {favorites.length === 0 ? (
                <p className="text-gray-400 text-center">Nenhum favorito salvo</p>
              ) : (
                <div className="space-y-3">
                  {favorites.map((favorite) => (
                    <motion.div
                      key={favorite.id}
                      className="bg-white/5 rounded-lg p-3"
                      whileHover={{ scale: 1.02 }}
                    >
                      <div className="flex justify-between items-start">
                        <div className="flex-1 cursor-pointer" onClick={() => loadFavorite(favorite)}>
                          <div className="text-white font-medium">{favorite.name}</div>
                          <div className="text-xs text-gray-500">{favorite.created}</div>
                          <div className="text-sm text-gray-400">
                            {favorite.options.join(', ')}
                          </div>
                        </div>
                        <button
                          onClick={() => deleteFavorite(favorite.id)}
                          className="text-red-400 hover:text-red-300 ml-2"
                        >
                          <FaTrash size={12} />
                        </button>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* History Panel */}
      <AnimatePresence>
        {showHistory && (
          <motion.div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowHistory(false)}
          >
            <motion.div
              className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 max-w-md w-full max-h-96 overflow-y-auto border border-white/20"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-bold text-white flex items-center">
                  <FaHistory className="mr-2" /> Histórico
                </h3>
                <button
                  onClick={clearHistory}
                  className="text-red-400 hover:text-red-300"
                >
                  <FaTrash />
                </button>
              </div>
              
              {history.length === 0 ? (
                <p className="text-gray-400 text-center">Nenhuma escolha ainda</p>
              ) : (
                <div className="space-y-3">
                  {history.map((item) => (
                    <motion.div
                      key={item.id}
                      className="bg-white/5 rounded-lg p-3 cursor-pointer hover:bg-white/10"
                      whileHover={{ scale: 1.02 }}
                      onClick={() => repeatLastChoice(item)}
                    >
                      <div className="text-sm text-gray-400">{item.timestamp}</div>
                      <div className="text-white font-medium">"{item.result}"</div>
                      <div className="text-xs text-gray-500">
                        Entre: {item.options.join(', ')}
                      </div>
                      {item.mode && (
                        <div className="text-xs text-purple-400 mt-1">
                          {item.mode === 'weighted' ? '⚖️ Com pesos' : '🎲 Normal'} - {item.style}
                        </div>
                      )}
                    </motion.div>
                  ))}
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div
        className="relative z-10 w-full max-w-md"
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
      >
        
        {/* Header with Controls */}
        <motion.div
          className="text-center mb-8"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          {/* Desktop Header */}
          <div className="hidden md:flex justify-between items-start mb-4">
            <div className="flex space-x-2">
              <button
                onClick={() => setShowHistory(true)}
                className="text-white/70 hover:text-white"
                title="Histórico"
              >
                <FaHistory className="w-5 h-5" />
              </button>
              <button
                onClick={() => setShowFavorites(true)}
                className="text-white/70 hover:text-white"
                title="Favoritos"
              >
                <FaHeart className="w-5 h-5" />
              </button>
              <button
                onClick={() => setShowStats(true)}
                className="text-white/70 hover:text-white"
                title="Estatísticas"
              >
                <FaChartBar className="w-5 h-5" />
              </button>
            </div>
            
            <motion.div 
              className="flex items-center justify-center"
              whileHover={{ scale: 1.05 }}
            >
              <motion.div
                animate={{ rotate: [0, 360] }}
                transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
              >
                <IoSparkles className="w-8 h-8 text-yellow-400 mr-4" />
              </motion.div>
              <h1 className="text-4xl font-bold text-white">Magic Cat</h1>
              <motion.div
                animate={{ rotate: [360, 0] }}
                transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
              >
                <IoSparkles className="w-8 h-8 text-yellow-400 ml-4" />
              </motion.div>
            </motion.div>

            <div className="flex space-x-2">
              <button
                onClick={() => setShowSettings(true)}
                className="text-white/70 hover:text-white"
                title="Configurações"
              >
                <FaCog className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Mobile Header */}
          <div className="md:hidden">
            <div className="flex justify-between items-center mb-4">
              <div className="w-8"></div> {/* Spacer for center alignment */}
              
              <motion.div 
                className="flex items-center justify-center"
                whileHover={{ scale: 1.05 }}
              >
                <motion.div
                  animate={{ rotate: [0, 360] }}
                  transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                >
                  <IoSparkles className="w-6 h-6 text-yellow-400 mr-2" />
                </motion.div>
                <h1 className="text-2xl font-bold text-white">Magic Cat</h1>
                <motion.div
                  animate={{ rotate: [360, 0] }}
                  transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                >
                  <IoSparkles className="w-6 h-6 text-yellow-400 ml-2" />
                </motion.div>
              </motion.div>

              <button
                onClick={() => setShowMobileMenu(!showMobileMenu)}
                className="text-white/70 hover:text-white p-2"
                title="Menu"
              >
                <AnimatePresence mode="wait">
                  {showMobileMenu ? (
                    <motion.div
                      key="close"
                      initial={{ rotate: -90, opacity: 0 }}
                      animate={{ rotate: 0, opacity: 1 }}
                      exit={{ rotate: 90, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      <FaTimes className="w-6 h-6" />
                    </motion.div>
                  ) : (
                    <motion.div
                      key="menu"
                      initial={{ rotate: 90, opacity: 0 }}
                      animate={{ rotate: 0, opacity: 1 }}
                      exit={{ rotate: -90, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      <FaBars className="w-6 h-6" />
                    </motion.div>
                  )}
                </AnimatePresence>
              </button>
            </div>
          </div>

          <motion.p
            className="text-gray-300 text-lg"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.4 }}
          >
            Deixe o Gênio decidir por você
          </motion.p>
          
          <motion.div
            className="mt-6 flex justify-center"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.6 }}
          >
            <motion.img
              src={catGenie}
              alt="Cat Genie - Choice Maker"
              className="w-80 h-auto rounded-lg"
              whileHover={{ scale: 1.05, rotate: 2 }}
              whileTap={{ scale: 0.95 }}
              transition={{ duration: 0.3 }}
            />
          </motion.div>
        </motion.div>

        {/* Categories */}
        <motion.div
          className="mb-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
        >
          <div className="flex flex-wrap gap-2 justify-center">
            {Object.entries(categories).map(([key, category]) => (
              <button
                key={key}
                onClick={() => loadCategory(key)}
                className={`px-3 py-2 rounded-lg text-sm flex items-center transition-all duration-200 ${
                  currentCategory === key
                    ? 'bg-purple-600 text-white'
                    : 'bg-white/10 text-gray-300 hover:bg-white/20'
                }`}
              >
                <category.icon className="mr-1 text-xs" />
                {category.name}
              </button>
            ))}
          </div>
        </motion.div>

        {/* Main Card */}
        <motion.div
          className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 shadow-2xl border border-white/20"
          initial={{ opacity: 0, x: -100 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, delay: 0.3 }}
          whileHover={{ scale: 1.02 }}
        >
          
          {/* Input Fields */}
          <div className="space-y-4 mb-6">
            {options.map((option, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: index % 2 === 0 ? -50 : 50 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: 0.5 + index * 0.1 }}
                className="relative"
              >
                <label className="block text-sm font-medium text-gray-200 mb-2">
                  Opção {index + 1}
                </label>
                <div className="flex gap-2">
                  <motion.input
                    type="text"
                    placeholder={`Digite sua ${index + 1}ª opção...`}
                    value={option}
                    onChange={(e) => updateOption(index, e.target.value)}
                    className="flex-1 p-4 bg-white/10 border border-white/30 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300"
                    disabled={isSelecting}
                    whileFocus={{ scale: 1.02 }}
                  />
                  {selectionMode === 'weighted' && option.trim() && (
                    <div className="flex items-center">
                      <input
                        type="range"
                        min="1"
                        max="100"
                        value={optionWeights[index]}
                        onChange={(e) => updateWeight(index, Number(e.target.value))}
                        className="w-16"
                        disabled={isSelecting}
                      />
                      <span className="text-white text-xs ml-1 w-8">
                        {optionWeights[index]}%
                      </span>
                    </div>
                  )}
                  {options.length > 2 && (
                    <button
                      onClick={() => removeOption(index)}
                      className="px-3 py-2 bg-red-600/20 hover:bg-red-600/30 text-red-400 rounded-lg"
                      disabled={isSelecting}
                    >
                      <FaMinus />
                    </button>
                  )}
                </div>
              </motion.div>
            ))}

            {options.length < 8 && (
              <motion.button
                onClick={addOption}
                className="w-full p-3 border-2 border-dashed border-white/30 rounded-xl text-white/70 hover:text-white hover:border-white/50 flex items-center justify-center"
                disabled={isSelecting}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <FaPlus className="mr-2" /> Adicionar Opção
              </motion.button>
            )}
          </div>

          {/* Action Buttons */}
          <motion.div
            className="space-y-4"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.8 }}
          >
            <motion.button
              onClick={handleSelect}
              disabled={isSelecting || options.filter(opt => opt.trim()).length < 2}
              className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 disabled:from-gray-600 disabled:to-gray-700 text-white font-semibold py-4 px-6 rounded-xl disabled:cursor-not-allowed flex items-center justify-center group"
              whileHover={{ scale: isSelecting ? 1 : 1.05 }}
              whileTap={{ scale: isSelecting ? 1 : 0.95 }}
              transition={{ duration: 0.2 }}
            >
              <AnimatePresence mode="wait">
                {isSelecting ? (
                  <motion.div
                    key="selecting"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex items-center"
                  >
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                    >
                      <FaRedo className="w-5 h-5 mr-2" />
                    </motion.div>
                    Selecionando...
                  </motion.div>
                ) : (
                  <motion.div
                    key="select"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex items-center"
                  >
                    <motion.div
                      whileHover={{ y: [-2, 0, -2] }}
                      transition={{ duration: 0.5, repeat: Infinity }}
                    >
                      <FaMagic className="w-5 h-5 mr-2" />
                    </motion.div>
                    Escolher por mim!
                    <motion.div
                      whileHover={{ x: [0, 5, 0] }}
                      transition={{ duration: 0.5, repeat: Infinity }}
                    >
                      <FaChevronRight className="w-5 h-5 ml-2" />
                    </motion.div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.button>

            <div className="flex gap-2">
              <AnimatePresence>
                {(result || isSelecting) && (
                  <motion.button
                    onClick={handleReset}
                    className="flex-1 bg-white/10 hover:bg-white/20 text-white font-medium py-3 px-6 rounded-xl border border-white/30"
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    transition={{ duration: 0.3 }}
                  >
                    Nova Escolha
                  </motion.button>
                )}
              </AnimatePresence>

              <button
                onClick={saveFavorite}
                className="px-4 py-3 bg-pink-600/20 hover:bg-pink-600/30 text-pink-400 rounded-xl border border-pink-400/30"
                disabled={isSelecting || options.filter(opt => opt.trim()).length < 2}
                title="Salvar como favorito"
              >
                <FaHeart />
              </button>

              <AnimatePresence>
                {result && !isSelecting && (
                  <motion.button
                    onClick={shareResult}
                    className="px-4 py-3 bg-green-600/20 hover:bg-green-600/30 text-green-400 rounded-xl border border-green-400/30"
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    transition={{ duration: 0.3 }}
                  >
                    <FaShare />
                  </motion.button>
                )}
              </AnimatePresence>
            </div>
          </motion.div>

          {/* Elimination Animation */}
          <AnimatePresence>
            {isEliminating && eliminationStage.length > 0 && (
              <motion.div
                className="mt-6 text-center"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                transition={{ duration: 0.4 }}
              >
                <h4 className="text-lg text-white mb-3">🏆 Torneio de Eliminação</h4>
                <div className="grid grid-cols-2 gap-2">
                  {eliminationStage.map((option, index) => (
                    <motion.div
                      key={option}
                      className="bg-purple-600/30 p-3 rounded-lg text-white text-sm"
                      animate={{ 
                        scale: [1, 1.1, 1],
                        rotate: [0, 2, -2, 0]
                      }}
                      transition={{ 
                        duration: 0.5,
                        delay: index * 0.1
                      }}
                    >
                      {option}
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Loading Animation */}
          <AnimatePresence>
            {isSelecting && !isEliminating && (
              <motion.div
                className="mt-6 text-center"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                transition={{ duration: 0.4 }}
              >
                {animationStyle === 'dice' && (
                  <motion.div
                    className="mb-3"
                    animate={{ 
                      rotateX: [0, 360],
                      rotateY: [0, 360]
                    }}
                    transition={{ 
                      duration: 1,
                      repeat: Infinity,
                      ease: "linear"
                    }}
                  >
                    <FaDice className="w-16 h-16 text-purple-400 mx-auto" />
                  </motion.div>
                )}
                
                {animationStyle === 'roulette' && (
                  <motion.div
                    className="w-16 h-16 rounded-full border-4 border-purple-500 border-t-yellow-400 mx-auto mb-3"
                    animate={{ rotate: 360 }}
                    transition={{ 
                      duration: 0.5,
                      repeat: Infinity,
                      ease: "linear"
                    }}
                  />
                )}
                
                {animationStyle === 'cards' && (
                  <div className="flex justify-center items-center space-x-2 mb-3">
                    {[0, 1, 2].map((index) => (
                      <motion.div
                        key={index}
                        className="w-8 h-12 bg-gradient-to-b from-purple-600 to-blue-600 rounded"
                        animate={{
                          rotateY: [0, 180, 0],
                          y: [0, -10, 0],
                        }}
                        transition={{
                          duration: 1,
                          repeat: Infinity,
                          delay: index * 0.2,
                        }}
                      />
                    ))}
                  </div>
                )}

                <motion.p
                  className="text-gray-300"
                  animate={{ opacity: [0.5, 1, 0.5] }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                >
                  {selectionMode === 'weighted' ? 'Calculando probabilidades...' : 'Analisando as opções...'}
                </motion.p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Result Display */}
          <AnimatePresence>
            {result && !isSelecting && (
              <motion.div
                className="mt-6 p-6 bg-gradient-to-r from-green-400/20 to-blue-400/20 rounded-xl border border-green-400/30 text-center"
                initial={{ opacity: 0, scale: 0.5, y: 50 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.5, y: -50 }}
                transition={{ 
                  duration: 0.6,
                  type: "spring",
                  stiffness: 100
                }}
              >
                <motion.div
                  className="mb-3"
                  animate={{ 
                    rotate: [0, 360],
                    scale: [1, 1.2, 1]
                  }}
                  transition={{ 
                    duration: 2,
                    repeat: Infinity,
                    ease: "easeInOut"
                  }}
                >
                  <BiTargetLock className="w-8 h-8 text-yellow-400 mx-auto" />
                </motion.div>
                
                <motion.h3
                  className="text-lg font-medium text-gray-200 mb-2"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.3 }}
                >
                  A escolha foi:
                </motion.h3>
                
                <motion.p
                  className="text-2xl font-bold text-white bg-gradient-to-r from-yellow-400 to-orange-400 bg-clip-text text-transparent"
                  initial={{ opacity: 0, scale: 0.5 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ 
                    delay: 0.5,
                    type: "spring",
                    stiffness: 200
                  }}
                >
                  {result}
                </motion.p>
                
                <motion.div
                  className="mt-4 flex justify-center space-x-1"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.7 }}
                >
                  {[...Array(5)].map((_, i) => (
                    <motion.div
                      key={i}
                      animate={{
                        scale: [1, 1.3, 1],
                        rotate: [0, 180, 360],
                      }}
                      transition={{
                        duration: 1.5,
                        repeat: Infinity,
                        delay: i * 0.1,
                      }}
                    >
                      <FaStar className="w-4 h-4 text-yellow-400" />
                    </motion.div>
                  ))}
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Footer */}
        <motion.div
          className="text-center mt-8"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 1 }}
        >
          <motion.p
            className="text-gray-400 text-sm flex items-center justify-center"
            whileHover={{ scale: 1.05 }}
          >
            Desenvolvido com
            <motion.span
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ duration: 1, repeat: Infinity }}
              className="mx-1"
            >
              ❤️
            </motion.span>
            por Tiago para a Kamilly
          </motion.p>
        </motion.div>
      </motion.div>
    </div>
  );
}

export default App;