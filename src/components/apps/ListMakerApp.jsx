import React, { useState } from 'react';
import { motion, AnimatePresence, Reorder } from 'framer-motion';
import { useAppsStore } from '../../stores/appsStore';
import './ListMakerApp.css';

const LIST_COLORS = [
  '#4ea8de', '#22c55e', '#f59e0b', '#ef4444',
  '#a855f7', '#ec4899', '#06b6d4', '#84cc16'
];

function ListMakerApp({ onClose }) {
  const {
    lists,
    createList,
    updateList,
    deleteList,
    addListItem,
    updateListItem,
    deleteListItem,
    reorderListItems
  } = useAppsStore();

  const [view, setView] = useState('lists'); // lists, items, new
  const [selectedList, setSelectedList] = useState(null);
  const [newListName, setNewListName] = useState('');
  const [newListColor, setNewListColor] = useState(LIST_COLORS[0]);
  const [newItemText, setNewItemText] = useState('');
  const [editingListId, setEditingListId] = useState(null);
  const [editListName, setEditListName] = useState('');
  const [editingItemId, setEditingItemId] = useState(null);
  const [editItemText, setEditItemText] = useState('');

  const handleCreateList = () => {
    if (!newListName.trim()) return;
    const list = createList(newListName.trim(), newListColor);
    setNewListName('');
    setNewListColor(LIST_COLORS[0]);
    setSelectedList(list);
    setView('items');
  };

  const handleOpenList = (list) => {
    setSelectedList(list);
    setView('items');
  };

  const handleAddItem = () => {
    if (!newItemText.trim() || !selectedList) return;
    addListItem(selectedList.id, newItemText.trim());
    setNewItemText('');
    // Refresh selected list
    const updated = lists.find(l => l.id === selectedList.id);
    setSelectedList(updated);
  };

  const handleDeleteItem = (itemId) => {
    deleteListItem(selectedList.id, itemId);
    const updated = lists.find(l => l.id === selectedList.id);
    setSelectedList(updated);
  };

  const handleDeleteList = (listId, e) => {
    e.stopPropagation();
    if (confirm('Delete this list?')) {
      deleteList(listId);
      if (selectedList?.id === listId) {
        setSelectedList(null);
        setView('lists');
      }
    }
  };

  const handleStartEdit = (list, e) => {
    e.stopPropagation();
    setEditingListId(list.id);
    setEditListName(list.name);
  };

  const handleSaveEdit = (listId) => {
    if (editListName.trim()) {
      updateList(listId, { name: editListName.trim() });
    }
    setEditingListId(null);
    setEditListName('');
  };

  const handleStartEditItem = (item, e) => {
    e.stopPropagation();
    setEditingItemId(item.id);
    setEditItemText(item.text);
  };

  const handleSaveEditItem = () => {
    if (editItemText.trim() && editingItemId) {
      updateListItem(selectedList.id, editingItemId, { text: editItemText.trim() });
      const updated = lists.find(l => l.id === selectedList.id);
      setSelectedList(updated);
    }
    setEditingItemId(null);
    setEditItemText('');
  };

  const handleReorder = (newItems) => {
    if (!selectedList) return;
    reorderListItems(selectedList.id, newItems);
    setSelectedList({ ...selectedList, items: newItems });
  };

  // Keep selected list in sync
  React.useEffect(() => {
    if (selectedList) {
      const updated = lists.find(l => l.id === selectedList.id);
      if (updated) setSelectedList(updated);
    }
  }, [lists]);

  return (
    <div className="listmaker-app">
      <div className="listmaker-header">
        <button
          className="listmaker-back"
          onClick={view === 'lists' ? onClose : () => setView('lists')}
        >
          {view === 'lists' ? '✕' : '←'}
        </button>
        <h2>
          {view === 'lists' && 'My Lists'}
          {view === 'new' && 'New List'}
          {view === 'items' && selectedList?.name}
        </h2>
        {view === 'lists' && (
          <button className="listmaker-add" onClick={() => setView('new')}>+</button>
        )}
        {view === 'items' && <div style={{ width: 36 }} />}
      </div>

      <div className="listmaker-content">
        <AnimatePresence mode="wait">
          {/* All Lists View */}
          {view === 'lists' && (
            <motion.div
              key="lists"
              className="lists-view"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              {lists.length === 0 ? (
                <div className="no-lists">
                  <span className="no-lists-icon">📋</span>
                  <p>No lists yet</p>
                  <button className="create-first-btn" onClick={() => setView('new')}>
                    Create your first list
                  </button>
                </div>
              ) : (
                <div className="lists-grid">
                  {lists.map((list, i) => (
                    <motion.div
                      key={list.id}
                      className="list-card"
                      style={{ '--list-color': list.color }}
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: i * 0.05 }}
                      onClick={() => handleOpenList(list)}
                    >
                      <div className="list-color-bar" />
                      <div className="list-card-content">
                        {editingListId === list.id ? (
                          <input
                            type="text"
                            className="list-edit-input"
                            value={editListName}
                            onChange={(e) => setEditListName(e.target.value)}
                            onBlur={() => handleSaveEdit(list.id)}
                            onKeyDown={(e) => e.key === 'Enter' && handleSaveEdit(list.id)}
                            onClick={(e) => e.stopPropagation()}
                            autoFocus
                          />
                        ) : (
                          <h4 className="list-card-name">{list.name}</h4>
                        )}
                        <p className="list-card-count">
                          {list.items.length} item{list.items.length !== 1 ? 's' : ''}
                        </p>
                      </div>
                      <div className="list-card-actions">
                        <button className="list-edit-btn" onClick={(e) => handleStartEdit(list, e)}>✏</button>
                        <button className="list-delete-btn" onClick={(e) => handleDeleteList(list.id, e)}>🗑</button>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </motion.div>
          )}

          {/* New List View */}
          {view === 'new' && (
            <motion.div
              key="new"
              className="new-list-view"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <div className="new-list-form">
                <label className="form-label">List Name</label>
                <input
                  type="text"
                  className="new-list-input"
                  placeholder="Enter list name..."
                  value={newListName}
                  onChange={(e) => setNewListName(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleCreateList()}
                  autoFocus
                />

                <label className="form-label">Color</label>
                <div className="color-picker">
                  {LIST_COLORS.map(color => (
                    <button
                      key={color}
                      className={`color-option ${newListColor === color ? 'active' : ''}`}
                      style={{ background: color }}
                      onClick={() => setNewListColor(color)}
                    />
                  ))}
                </div>

                <button
                  className="create-list-btn"
                  onClick={handleCreateList}
                  disabled={!newListName.trim()}
                >
                  Create List
                </button>
              </div>
            </motion.div>
          )}

          {/* List Items View */}
          {view === 'items' && selectedList && (
            <motion.div
              key="items"
              className="items-view"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <div className="add-item-row">
                <input
                  type="text"
                  className="add-item-input"
                  placeholder="Add new item..."
                  value={newItemText}
                  onChange={(e) => setNewItemText(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleAddItem()}
                  style={{ '--list-color': selectedList.color }}
                />
                <button
                  className="add-item-btn"
                  onClick={handleAddItem}
                  disabled={!newItemText.trim()}
                  style={{ background: selectedList.color }}
                >
                  +
                </button>
              </div>

              {selectedList.items.length === 0 ? (
                <div className="no-items">
                  <p>No items yet. Add one above!</p>
                </div>
              ) : (
                <Reorder.Group
                  axis="y"
                  values={selectedList.items}
                  onReorder={handleReorder}
                  className="items-list"
                >
                  {selectedList.items.map((item) => (
                    <Reorder.Item
                      key={item.id}
                      value={item}
                      className="item-row"
                      style={{ '--list-color': selectedList.color }}
                      whileDrag={{ scale: 1.02, boxShadow: '0 8px 24px rgba(0,0,0,0.3)' }}
                    >
                      <span className="item-drag-handle">⠿</span>
                      {editingItemId === item.id ? (
                        <input
                          type="text"
                          className="item-edit-input"
                          value={editItemText}
                          onChange={(e) => setEditItemText(e.target.value)}
                          onBlur={handleSaveEditItem}
                          onKeyDown={(e) => e.key === 'Enter' && handleSaveEditItem()}
                          autoFocus
                          onClick={(e) => e.stopPropagation()}
                        />
                      ) : (
                        <span
                          className="item-text"
                          onDoubleClick={(e) => handleStartEditItem(item, e)}
                        >
                          {item.text}
                        </span>
                      )}
                      <button
                        className="item-delete"
                        onClick={() => handleDeleteItem(item.id)}
                      >
                        ✕
                      </button>
                    </Reorder.Item>
                  ))}
                </Reorder.Group>
              )}

              <div className="items-footer">
                <span className="items-count" style={{ color: selectedList.color }}>
                  {selectedList.items.length} item{selectedList.items.length !== 1 ? 's' : ''}
                </span>
                <span className="drag-hint">Drag to reorder</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

export default ListMakerApp;
