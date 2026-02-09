import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useGameStore } from '../stores/gameStore';
import GameCard from '../components/cards/GameCard';
import Button from '../components/ui/Button';
import Modal from '../components/ui/Modal';
import './ShopScreen.css';

const PACKS = [
  {
    id: 'common',
    name: 'Common Pack',
    price: 100,
    cards: 3,
    description: 'Contains 3 cards with higher chance for commons.',
    color: '#9ca3af',
    image: '/assets/shop/pack_common.png'
  },
  {
    id: 'rare',
    name: 'Rare Pack',
    price: 300,
    cards: 5,
    description: 'Contains 5 cards with better odds for rares.',
    color: '#3b82f6',
    image: '/assets/shop/pack_rare.png'
  },
  {
    id: 'legendary',
    name: 'Legendary Pack',
    price: 1000,
    cards: 5,
    description: 'Contains 5 cards with best odds for legendaries!',
    color: '#f59e0b',
    image: '/assets/shop/pack_legendary.png'
  }
];

function ShopScreen() {
  const navigate = useNavigate();
  const { coins, openPack } = useGameStore();

  const [showOpening, setShowOpening] = useState(false);
  const [openedCards, setOpenedCards] = useState([]);
  const [revealedIndex, setRevealedIndex] = useState(-1);

  // Track timeouts for cleanup
  const revealTimeoutsRef = useRef([]);

  // Cleanup timeouts on unmount
  useEffect(() => {
    return () => {
      revealTimeoutsRef.current.forEach(t => clearTimeout(t));
    };
  }, []);

  const handleBuyPack = (packType) => {
    const cards = openPack(packType);
    if (cards) {
      // Clear any existing timeouts
      revealTimeoutsRef.current.forEach(t => clearTimeout(t));
      revealTimeoutsRef.current = [];

      setOpenedCards(cards);
      setShowOpening(true);
      setRevealedIndex(-1);

      // Reveal cards one by one (with tracked timeouts)
      cards.forEach((_, index) => {
        const timeoutId = setTimeout(() => {
          setRevealedIndex(index);
        }, (index + 1) * 500);
        revealTimeoutsRef.current.push(timeoutId);
      });
    }
  };

  const handleCloseOpening = () => {
    setShowOpening(false);
    setOpenedCards([]);
    setRevealedIndex(-1);
  };

  return (
    <div className="shop-screen">
      <div className="shop-header">
        <button className="back-btn" onClick={() => navigate('/')}>
          {'<'} BACK
        </button>
        <h1>SHOP</h1>
        <div className="coins-display-large">
          <span className="coin-icon">C</span>
          <span className="coin-value">{coins.toLocaleString()}</span>
        </div>
      </div>

      <div className="shop-content">
        <div className="packs-grid">
          {PACKS.map((pack) => (
            <motion.div
              key={pack.id}
              className="pack-card"
              style={{ '--pack-color': pack.color }}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <div className="pack-image">
                {pack.image ? (
                  <img src={pack.image} alt={pack.name} className="pack-img" />
                ) : (
                  <div className="pack-placeholder">
                    <span className="pack-cards-count">{pack.cards}</span>
                    <span className="pack-cards-label">CARDS</span>
                  </div>
                )}
              </div>
              <div className="pack-info">
                <h3 className="pack-name">{pack.name}</h3>
                <p className="pack-description">{pack.description}</p>
                <div className="pack-price">
                  <span className="coin-icon small">C</span>
                  <span>{pack.price}</span>
                </div>
                <Button
                  variant="primary"
                  onClick={() => handleBuyPack(pack.id)}
                  disabled={coins < pack.price}
                >
                  {coins >= pack.price ? 'BUY' : 'Not Enough'}
                </Button>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Pack Opening Modal */}
      <Modal
        isOpen={showOpening}
        onClose={handleCloseOpening}
        title="Pack Opened!"
        size="large"
        showCloseButton={revealedIndex >= openedCards.length - 1}
      >
        <div className="pack-opening">
          <div className="opened-cards">
            {openedCards.map((card, index) => (
              <motion.div
                key={`opened-${index}`}
                className={`opened-card ${index <= revealedIndex ? 'revealed' : ''}`}
                initial={{ rotateY: 180, scale: 0.8 }}
                animate={index <= revealedIndex ? { rotateY: 0, scale: 1 } : {}}
                transition={{ duration: 0.5 }}
              >
                {index <= revealedIndex ? (
                  <GameCard
                    card={card}
                    size="normal"
                  />
                ) : (
                  <div className="card-back-opening">?</div>
                )}
              </motion.div>
            ))}
          </div>
          {revealedIndex >= openedCards.length - 1 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="opening-actions"
            >
              <Button variant="primary" onClick={handleCloseOpening}>
                AWESOME!
              </Button>
            </motion.div>
          )}
        </div>
      </Modal>
    </div>
  );
}

export default ShopScreen;
