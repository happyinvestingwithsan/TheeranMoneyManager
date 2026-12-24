import React, { useState } from 'react';
import { sound } from '../utils/soundEngine';

const EARN_CATS = [
  { id: 'Chores', label: '🧹 Chores' },
  { id: 'Allowance', label: '💰 Pocket Money' },
  { id: 'Gift', label: '🎁 Gift' },
  { id: 'Good Habit', label: '⭐ Good Habit' },
];

const SPEND_CATS = [
  { id: 'Snacks', label: '🍭 Snacks' },
  { id: 'Toys', label: '🧸 Toys' },
  { id: 'Books', label: '📚 Books' },
  { id: 'Games', label: '🎮 Games' },
  { id: 'Fun', label: '🎈 Fun' },
];

const GIVE_CATS = [
  { id: 'Help Someone', label: '🤝 Help Someone' },
  { id: 'Animal Care', label: '🐾 Animal Care' },
  { id: 'Friend Gift', label: '🎁 Friend Gift' },
  { id: 'Charity', label: '💖 Sharing' },
];

const GOAL_EMOJIS = ['🧱', '🚲', '🏏', '🎮', '📚', '🚀', '🎨', '⚽'];

export function EarnModal({ onClose, onConfirm }) {
  const [step, setStep] = useState(1);
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Chores');
  const [note, setNote] = useState('');
  const [customMode, setCustomMode] = useState(false);

  const numAmt = Math.max(0, Math.round(Number(amount) || 0));
  const defaultSpend = Math.round(numAmt * 0.5);
  const defaultSave = Math.round(numAmt * 0.3);
  const defaultGive = Math.max(0, numAmt - defaultSpend - defaultSave);

  const [spendPart, setSpendPart] = useState(0);
  const [savePart, setSavePart] = useState(0);
  const [givePart, setGivePart] = useState(0);

  const goToSplit = (e) => {
    e.preventDefault();
    if (numAmt <= 0) return;
    sound.playCoin();
    setSpendPart(defaultSpend);
    setSavePart(defaultSave);
    setGivePart(defaultGive);
    setStep(2);
  };

  const sumParts = spendPart + savePart + givePart;
  const isValidSplit = sumParts === numAmt;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        <div className="modal-title">
          <span>{step === 1 ? '🪙 Add Earned Money!' : '🌟 Split Your Treasure!'}</span>
          <button className="close-x" onClick={onClose} aria-label="Close">✕</button>
        </div>

        {step === 1 ? (
          <form onSubmit={goToSplit}>
            <div className="chip-row">
              {EARN_CATS.map((c) => (
                <button
                  type="button"
                  key={c.id}
                  className={`chip-btn ${category === c.id ? 'active' : ''}`}
                  onClick={() => { sound.playTap(); setCategory(c.id); }}
                >
                  {c.label}
                </button>
              ))}
            </div>

            <input
              type="number"
              min="1"
              step="1"
              className="big-input"
              placeholder="₹ How much did you earn?"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              autoFocus
              required
            />

            <input
              type="text"
              className="text-input"
              placeholder="What was it for? (optional)"
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />

            <button type="submit" className="primary-cta" style={{ background: 'linear-gradient(180deg, #fbbf24, #f59e0b)', boxShadow: '0 5px 0 #b45309' }}>
              Next: Split Treasure! ✨
            </button>
          </form>
        ) : (
          <div>
            <p style={{ fontWeight: 800, marginTop: 0, color: '#334155' }}>
              Woohoo! You earned <strong>₹{numAmt}</strong>! Sprouty suggests the smart <strong>50 / 30 / 20</strong> rule:
            </p>

            <div style={{ display: 'grid', gap: 10, marginBottom: 14 }}>
              <div style={{ background: '#ffe4e6', padding: '10px 14px', borderRadius: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontWeight: 800 }}>🛍️ Spend Wallet (50%)</span>
                {customMode ? (
                  <input
                    type="number"
                    min="0"
                    max={numAmt}
                    value={spendPart}
                    onChange={(e) => setSpendPart(Math.max(0, Math.round(Number(e.target.value) || 0)))}
                    style={{ width: 84, padding: '6px 8px', borderRadius: 10, border: '2px solid #fb7185', fontWeight: 800, fontSize: '1rem' }}
                  />
                ) : (
                  <strong style={{ fontSize: '1.15rem' }}>₹{defaultSpend}</strong>
                )}
              </div>

              <div style={{ background: '#d1fae5', padding: '10px 14px', borderRadius: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontWeight: 800 }}>🌳 Savings Jar (30%)</span>
                {customMode ? (
                  <input
                    type="number"
                    min="0"
                    max={numAmt}
                    value={savePart}
                    onChange={(e) => setSavePart(Math.max(0, Math.round(Number(e.target.value) || 0)))}
                    style={{ width: 84, padding: '6px 8px', borderRadius: 10, border: '2px solid #34d399', fontWeight: 800, fontSize: '1rem' }}
                  />
                ) : (
                  <strong style={{ fontSize: '1.15rem' }}>₹{defaultSave}</strong>
                )}
              </div>

              <div style={{ background: '#fce7f3', padding: '10px 14px', borderRadius: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontWeight: 800 }}>🌱 Give / Seeds (20%)</span>
                {customMode ? (
                  <input
                    type="number"
                    min="0"
                    max={numAmt}
                    value={givePart}
                    onChange={(e) => setGivePart(Math.max(0, Math.round(Number(e.target.value) || 0)))}
                    style={{ width: 84, padding: '6px 8px', borderRadius: 10, border: '2px solid #f472b6', fontWeight: 800, fontSize: '1rem' }}
                  />
                ) : (
                  <strong style={{ fontSize: '1.15rem' }}>₹{defaultGive}</strong>
                )}
              </div>
            </div>

            {customMode && !isValidSplit && (
              <p style={{ color: '#e11d48', fontWeight: 800, fontSize: '0.9rem', margin: '0 0 10px' }}>
                Total must equal ₹{numAmt} (currently ₹{sumParts})
              </p>
            )}

            {!customMode ? (
              <>
                <button
                  className="primary-cta"
                  style={{ background: 'linear-gradient(180deg, #34d399, #10b981)', boxShadow: '0 5px 0 #047857' }}
                  onClick={() => onConfirm({ amount: numAmt, category, note, split: { spend: defaultSpend, save: defaultSave, give: defaultGive } })}
                >
                  Use Sprouty's Smart Split! 🌟
                </button>
                <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
                  <button
                    type="button"
                    className="small-btn"
                    style={{ flex: 1, padding: 10 }}
                    onClick={() => { sound.playTap(); setCustomMode(true); }}
                  >
                    🎛️ Let Me Choose
                  </button>
                  <button
                    type="button"
                    className="small-btn"
                    style={{ flex: 1, padding: 10, background: '#fef3c7', color: '#92400e' }}
                    onClick={() => onConfirm({ amount: numAmt, category, note, split: { spend: numAmt, save: 0, give: 0 } })}
                  >
                    👛 Keep All in Wallet
                  </button>
                </div>
              </>
            ) : (
              <button
                className="primary-cta"
                disabled={!isValidSplit}
                style={{ opacity: isValidSplit ? 1 : 0.5 }}
                onClick={() => onConfirm({ amount: numAmt, category, note, split: { spend: spendPart, save: savePart, give: givePart } })}
              >
                Save My Custom Split! ✅
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export function SpendModal({ maxSpend, onClose, onConfirm }) {
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Snacks');
  const [needOrWant, setNeedOrWant] = useState('Want');
  const [note, setNote] = useState('');

  const numAmt = Math.max(0, Math.round(Number(amount) || 0));
  const tooMuch = numAmt > maxSpend;

  const submit = (e) => {
    e.preventDefault();
    if (numAmt <= 0 || tooMuch) return;
    onConfirm({ amount: numAmt, category, needOrWant, note });
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        <div className="modal-title">
          <span>🛍️ Spend from Wallet</span>
          <button className="close-x" onClick={onClose} aria-label="Close">✕</button>
        </div>

        <p style={{ marginTop: 0, fontWeight: 800, color: '#64748b' }}>
          Available in Spend Wallet: <strong style={{ color: '#0f172a' }}>₹{maxSpend}</strong>
        </p>

        <form onSubmit={submit}>
          <div className="chip-row">
            {SPEND_CATS.map((c) => (
              <button
                type="button"
                key={c.id}
                className={`chip-btn ${category === c.id ? 'active' : ''}`}
                onClick={() => { sound.playTap(); setCategory(c.id); }}
              >
                {c.label}
              </button>
            ))}
          </div>

          <div className="chip-row">
            {['Need', 'Want'].map((nw) => (
              <button
                type="button"
                key={nw}
                className={`chip-btn ${needOrWant === nw ? 'active' : ''}`}
                onClick={() => { sound.playTap(); setNeedOrWant(nw); }}
              >
                {nw === 'Need' ? '✅ Need (Important)' : '🎈 Want (Fun Treat)'}
              </button>
            ))}
          </div>

          <input
            type="number"
            min="1"
            step="1"
            className="big-input"
            placeholder="₹ How much did it cost?"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            autoFocus
            required
          />

          {tooMuch && (
            <p style={{ color: '#e11d48', fontWeight: 800, marginTop: -4 }}>
              Uh oh! You only have ₹{maxSpend} in your Spend Wallet!
            </p>
          )}

          <input
            type="text"
            className="text-input"
            placeholder="What did you buy? (optional)"
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />

          <button
            type="submit"
            disabled={tooMuch || numAmt <= 0}
            className="primary-cta"
            style={{ background: 'linear-gradient(180deg, #fb7185, #f43f5e)', boxShadow: '0 5px 0 #be123c', opacity: tooMuch ? 0.5 : 1 }}
          >
            Spend ₹{numAmt || 0} 💸
          </button>
        </form>
      </div>
    </div>
  );
}

export function SaveModal({ maxSpend, goals, onClose, onConfirm }) {
  const [amount, setAmount] = useState('');
  const [goalId, setGoalId] = useState(goals[0]?.id || 'jar');
  const [source, setSource] = useState(maxSpend > 0 ? 'wallet' : 'new');

  const numAmt = Math.max(0, Math.round(Number(amount) || 0));
  const invalidWallet = source === 'wallet' && numAmt > maxSpend;

  const submit = (e) => {
    e.preventDefault();
    if (numAmt <= 0 || invalidWallet) return;
    onConfirm({ amount: numAmt, goalId, source });
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        <div className="modal-title">
          <span>🌳 Water Your Savings!</span>
          <button className="close-x" onClick={onClose} aria-label="Close">✕</button>
        </div>

        <form onSubmit={submit}>
          <div className="chip-row">
            <button
              type="button"
              className={`chip-btn ${source === 'wallet' ? 'active' : ''}`}
              onClick={() => { sound.playTap(); setSource('wallet'); }}
            >
              👛 Move from Wallet (₹{maxSpend})
            </button>
            <button
              type="button"
              className={`chip-btn ${source === 'new' ? 'active' : ''}`}
              onClick={() => { sound.playTap(); setSource('new'); }}
            >
              ✨ Direct Bonus Save
            </button>
          </div>

          {goals.length > 0 && (
            <div style={{ marginBottom: 12 }}>
              <label style={{ display: 'block', fontWeight: 800, marginBottom: 6, fontSize: '0.9rem' }}>
                Which Savings Goal?
              </label>
              <div className="chip-row">
                {goals.map((g) => (
                  <button
                    type="button"
                    key={g.id}
                    className={`chip-btn ${goalId === g.id ? 'active' : ''}`}
                    onClick={() => { sound.playTap(); setGoalId(g.id); }}
                  >
                    {g.emoji} {g.name}
                  </button>
                ))}
                <button
                  type="button"
                  className={`chip-btn ${goalId === 'jar' ? 'active' : ''}`}
                  onClick={() => { sound.playTap(); setGoalId('jar'); }}
                >
                  🏦 General Savings
                </button>
              </div>
            </div>
          )}

          <input
            type="number"
            min="1"
            step="1"
            className="big-input"
            placeholder="₹ How much to save?"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            autoFocus
            required
          />

          {invalidWallet && (
            <p style={{ color: '#e11d48', fontWeight: 800, marginTop: -4 }}>
              Your Spend Wallet has ₹{maxSpend}. Switch to "Direct Bonus Save" or lower the amount!
            </p>
          )}

          <button
            type="submit"
            disabled={invalidWallet || numAmt <= 0}
            className="primary-cta"
            style={{ background: 'linear-gradient(180deg, #34d399, #10b981)', boxShadow: '0 5px 0 #047857', opacity: invalidWallet ? 0.5 : 1 }}
          >
            Save ₹{numAmt || 0} 🌱
          </button>
        </form>
      </div>
    </div>
  );
}

export function GiveModal({ maxGive, maxSpend, onClose, onConfirm }) {
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Help Someone');
  const [source, setSource] = useState(maxGive > 0 ? 'give' : 'wallet');
  const [note, setNote] = useState('');

  const numAmt = Math.max(0, Math.round(Number(amount) || 0));
  const limit = source === 'give' ? maxGive : maxSpend;
  const tooMuch = numAmt > limit;

  const submit = (e) => {
    e.preventDefault();
    if (numAmt <= 0 || tooMuch) return;
    onConfirm({ amount: numAmt, category, source, note });
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        <div className="modal-title">
          <span>🌱 Plant a Kindness Seed!</span>
          <button className="close-x" onClick={onClose} aria-label="Close">✕</button>
        </div>

        <form onSubmit={submit}>
          <div className="chip-row">
            <button
              type="button"
              className={`chip-btn ${source === 'give' ? 'active' : ''}`}
              onClick={() => { sound.playTap(); setSource('give'); }}
            >
              🌸 Seeds Jar (₹{maxGive})
            </button>
            <button
              type="button"
              className={`chip-btn ${source === 'wallet' ? 'active' : ''}`}
              onClick={() => { sound.playTap(); setSource('wallet'); }}
            >
              👛 Spend Wallet (₹{maxSpend})
            </button>
          </div>

          <div className="chip-row">
            {GIVE_CATS.map((c) => (
              <button
                type="button"
                key={c.id}
                className={`chip-btn ${category === c.id ? 'active' : ''}`}
                onClick={() => { sound.playTap(); setCategory(c.id); }}
              >
                {c.label}
              </button>
            ))}
          </div>

          <input
            type="number"
            min="1"
            step="1"
            className="big-input"
            placeholder="₹ How much to give?"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            autoFocus
            required
          />

          {tooMuch && (
            <p style={{ color: '#e11d48', fontWeight: 800, marginTop: -4 }}>
              That jar has ₹{limit} right now!
            </p>
          )}

          <input
            type="text"
            className="text-input"
            placeholder="Who did you help? (optional)"
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />

          <button
            type="submit"
            disabled={tooMuch || numAmt <= 0}
            className="primary-cta"
            style={{ background: 'linear-gradient(180deg, #f472b6, #ec4899)', boxShadow: '0 5px 0 #9d174d', opacity: tooMuch ? 0.5 : 1 }}
          >
            Plant Kindness Seed 🌸
          </button>
        </form>
      </div>
    </div>
  );
}

export function NewGoalModal({ onClose, onConfirm }) {
  const [name, setName] = useState('');
  const [target, setTarget] = useState('');
  const [emoji, setEmoji] = useState('🧱');

  const submit = (e) => {
    e.preventDefault();
    const numTarget = Math.max(1, Math.round(Number(target) || 0));
    if (!name.trim() || numTarget <= 0) return;
    onConfirm({ name: name.trim(), target: numTarget, emoji });
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        <div className="modal-title">
          <span>🎯 New Savings Goal</span>
          <button className="close-x" onClick={onClose} aria-label="Close">✕</button>
        </div>

        <form onSubmit={submit}>
          <div className="chip-row">
            {GOAL_EMOJIS.map((em) => (
              <button
                type="button"
                key={em}
                className={`chip-btn ${emoji === em ? 'active' : ''}`}
                style={{ fontSize: '1.3rem' }}
                onClick={() => { sound.playTap(); setEmoji(em); }}
              >
                {em}
              </button>
            ))}
          </div>

          <input
            type="text"
            className="text-input"
            placeholder="Goal name (e.g. LEGO Set, Bicycle)"
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoFocus
            required
          />

          <input
            type="number"
            min="1"
            step="1"
            className="big-input"
            placeholder="₹ Target amount"
            value={target}
            onChange={(e) => setTarget(e.target.value)}
            required
          />

          <button type="submit" className="primary-cta">
            Create Goal! 🚀
          </button>
        </form>
      </div>
    </div>
  );
}
