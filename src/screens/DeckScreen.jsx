import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useGameStore } from '../stores/gameStore';
import { CARDS } from '../data/cards';
import GameCard from '../components/cards/GameCard';
import Button from '../components/ui/Button';
import './DeckScreen.css';

function DeckScreen() {
  const navigate = useNavigate();
  const { deck, collection, setDeck, addToDeck, removeFromDeck, isDeckValid } = useGameStore();

  const [filter, setFilter] = useState('all');
  const [sortBy, setSortBy] = useState('cost');

  // Get collection cards
  const collectionCards = Object.entries(collection)
    .filter(([cardId, count]) => count > 0)
    .map(([cardId, count]) => ({
      ...CARDS[cardId],
      id: cardId,
      owned: count,
      inDeck: deck.filter(id => id === cardId).length
    }))
    .filter(card => {
      if (filter === 'all') return true;
      return card.type === filter;
    })
    .sort((a, b) => {
      if (sortBy === 'cost') return a.cost - b.cost;
      if (sortBy === 'name') return a.name.localeCompare(b.name);
      if (sortBy === 'attack') return (b.attack || 0) - (a.attack || 0);
      if (sortBy === 'rarity') {
        const rarityOrder = { common: 0, uncommon: 1, rare: 2, legendary: 3, mythical: 4, ritual: 5 };
        return rarityOrder[b.rarity] - rarityOrder[a.rarity];
      }
      return 0;
    });

  // Get deck cards with counts
  const deckCards = {};
  deck.forEach(cardId => {
    if (!deckCards[cardId]) {
      deckCards[cardId] = { card: CARDS[cardId], count: 0 };
    }
    deckCards[cardId].count++;
  });

  const handleAddToDeck = (cardId) => {
    if (deck.length >= 40) return;
    const owned = collection[cardId] || 0;
    const inDeck = deck.filter(id => id === cardId).length;
    if (inDeck >= owned || inDeck >= 3) return;
    addToDeck(cardId);
  };

  const handleRemoveFromDeck = (cardId) => {
    removeFromDeck(cardId);
  };

  const isValid = isDeckValid();

  return (
    <div className="deck-screen">
      <div className="deck-header">
        <button className="back-btn" onClick={() => navigate('/')}>
          {'<'} BACK
        </button>
        <h1>DECK BUILDER</h1>
        <div className="deck-status">
          <span className={`deck-count ${deck.length === 40 ? 'complete' : ''}`}>
            {deck.length}/40
          </span>
          {isValid && <span className="valid-badge">VALID</span>}
        </div>
      </div>

      <div className="deck-content">
        {/* Current Deck */}
        <div className="current-deck">
          <h2>YOUR DECK</h2>
          <div className="deck-list">
            {Object.entries(deckCards).map(([cardId, { card, count }]) => card ? (
              <div
                key={cardId}
                className={`deck-item rarity-${card.rarity}`}
                onClick={() => handleRemoveFromDeck(cardId)}
              >
                <span className="deck-item-cost">{card.cost}</span>
                <span className="deck-item-name">{card.name}</span>
                <span className="deck-item-count">x{count}</span>
              </div>
            ) : null)}
            {deck.length === 0 && (
              <p className="empty-deck">Add cards from your collection</p>
            )}
          </div>
        </div>

        {/* Collection */}
        <div className="collection-panel">
          <div className="collection-filters">
            <div className="filter-group">
              <label>Type:</label>
              <select value={filter} onChange={(e) => setFilter(e.target.value)}>
                <option value="all">All</option>
                <option value="creature">Creatures</option>
                <option value="spell">Spells</option>
                <option value="trap">Traps</option>
                <option value="equipment">Equipment</option>
                <option value="ritual">Ritual</option>
              </select>
            </div>
            <div className="filter-group">
              <label>Sort:</label>
              <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                <option value="cost">Cost</option>
                <option value="name">Name</option>
                <option value="attack">Attack</option>
                <option value="rarity">Rarity</option>
              </select>
            </div>
          </div>

          <div className="collection-grid">
            {collectionCards.map((card) => (
              <div
                key={card.id}
                className={`collection-card-wrapper ${card.inDeck >= 3 || card.inDeck >= card.owned ? 'maxed' : ''}`}
                onClick={() => handleAddToDeck(card.id)}
              >
                <GameCard
                  cardId={card.id}
                  size="small"
                  disabled={card.inDeck >= 3 || card.inDeck >= card.owned}
                />
                <div className="card-counts">
                  <span className="in-deck">{card.inDeck}</span>
                  <span className="separator">/</span>
                  <span className="owned">{card.owned}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default DeckScreen;
