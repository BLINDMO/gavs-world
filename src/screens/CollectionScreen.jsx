import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useGameStore } from '../stores/gameStore';
import { CARDS } from '../data/cards';
import GameCard from '../components/cards/GameCard';
import Modal from '../components/ui/Modal';
import './CollectionScreen.css';

function CollectionScreen() {
  const navigate = useNavigate();
  const { collection } = useGameStore();

  const [filter, setFilter] = useState('all');
  const [rarityFilter, setRarityFilter] = useState('all');
  const [sortBy, setSortBy] = useState('name');
  const [selectedCard, setSelectedCard] = useState(null);

  // Get all cards with ownership info
  const allCards = Object.values(CARDS).map(card => ({
    ...card,
    owned: collection[card.id] || 0
  }));

  // Filter and sort
  const filteredCards = allCards
    .filter(card => {
      if (filter !== 'all' && card.type !== filter) return false;
      if (rarityFilter !== 'all' && card.rarity !== rarityFilter) return false;
      return true;
    })
    .sort((a, b) => {
      if (sortBy === 'name') return a.name.localeCompare(b.name);
      if (sortBy === 'cost') return a.cost - b.cost;
      if (sortBy === 'attack') return (b.attack || 0) - (a.attack || 0);
      if (sortBy === 'owned') return b.owned - a.owned;
      return 0;
    });

  const totalOwned = Object.values(collection).reduce((sum, count) => sum + (count > 0 ? 1 : 0), 0);
  const totalCards = Object.keys(CARDS).length;

  return (
    <div className="collection-screen">
      <div className="collection-header">
        <button className="back-btn" onClick={() => navigate('/')}>
          {'<'} BACK
        </button>
        <h1>COLLECTION</h1>
        <div className="collection-progress">
          <span className="progress-text">{totalOwned}/{totalCards}</span>
          <span className="progress-label">Cards Collected</span>
        </div>
      </div>

      <div className="collection-filters">
        <div className="filter-group">
          <label>Type:</label>
          <select value={filter} onChange={(e) => setFilter(e.target.value)}>
            <option value="all">All Types</option>
            <option value="creature">Creatures</option>
            <option value="spell">Spells</option>
            <option value="trap">Traps</option>
            <option value="equipment">Equipment</option>
            <option value="ritual">Ritual</option>
          </select>
        </div>
        <div className="filter-group">
          <label>Rarity:</label>
          <select value={rarityFilter} onChange={(e) => setRarityFilter(e.target.value)}>
            <option value="all">All Rarities</option>
            <option value="common">Common</option>
            <option value="uncommon">Uncommon</option>
            <option value="rare">Rare</option>
            <option value="legendary">Legendary</option>
            <option value="mythical">Mythical</option>
            <option value="ritual">Ritual</option>
          </select>
        </div>
        <div className="filter-group">
          <label>Sort:</label>
          <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
            <option value="name">Name</option>
            <option value="cost">Cost</option>
            <option value="attack">Attack</option>
            <option value="owned">Owned</option>
          </select>
        </div>
      </div>

      <div className="collection-grid">
        {filteredCards.map((card) => (
          <motion.div
            key={card.id}
            className={`collection-item ${card.owned === 0 ? 'not-owned' : ''}`}
            onClick={() => setSelectedCard(card)}
            whileHover={{ scale: 1.05 }}
          >
            <GameCard
              cardId={card.id}
              size="normal"
              disabled={card.owned === 0}
            />
            <div className="owned-count">
              {card.owned > 0 ? `x${card.owned}` : 'Not Owned'}
            </div>
          </motion.div>
        ))}
      </div>

      {/* Card Detail Modal */}
      <Modal
        isOpen={!!selectedCard}
        onClose={() => setSelectedCard(null)}
        title="Card Details"
      >
        {selectedCard && (
          <div className="card-detail">
            <div className="card-detail-display">
              <GameCard cardId={selectedCard.id} size="large" />
            </div>
            <div className="card-detail-info">
              <h2 className={`card-name rarity-text-${selectedCard.rarity}`}>
                {selectedCard.name}
              </h2>
              <div className="card-meta">
                <span className="card-type">{selectedCard.type}</span>
                <span className="card-rarity">{selectedCard.rarity}</span>
              </div>
              {selectedCard.abilityText && (
                <div className="card-ability-detail">
                  <h4>Ability</h4>
                  <p>{selectedCard.abilityText}</p>
                </div>
              )}
              {selectedCard.flavor && (
                <div className="card-flavor">
                  <p>"{selectedCard.flavor}"</p>
                </div>
              )}
              <div className="card-stats-detail">
                <div className="stat-row">
                  <span className="stat-label">Cost:</span>
                  <span className="stat-value">{selectedCard.cost}</span>
                </div>
                {selectedCard.attack > 0 && (
                  <div className="stat-row">
                    <span className="stat-label">Attack:</span>
                    <span className="stat-value attack">{selectedCard.attack}</span>
                  </div>
                )}
                {selectedCard.health > 0 && (
                  <div className="stat-row">
                    <span className="stat-label">Health:</span>
                    <span className="stat-value health">{selectedCard.health}</span>
                  </div>
                )}
              </div>
              <div className="owned-info">
                Owned: <span className="owned-value">{selectedCard.owned}</span>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

export default CollectionScreen;
