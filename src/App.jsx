import React, { useEffect, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import { Volume2, VolumeX, Cloud, Settings, Plus, HelpCircle } from 'lucide-react';
import { Sprouty } from './components/Sprouty';
import { TutorialTour } from './components/TutorialTour';
import {
  EarnModal,
  SpendModal,
  SaveModal,
  GiveModal,
  NewGoalModal,
} from './components/ActionModals';
import { SettingsModal } from './components/SettingsModal';
import { sound } from './utils/soundEngine';
import {
  DEFAULT_GOOGLE_CLIENT_ID,
  connectGoogleDrive,
  loadFromGoogleDrive,
  saveToGoogleDrive,
} from './utils/driveSync';

const STORAGE_KEY = 'theeran_money_garden_v1';
const CLIENT_ID_KEY = 'theeran_google_client_id';
const TUTORIAL_DONE_KEY = 'theeran_tutorial_done_v1';
const LAST_SYNCED_KEY = 'theeran_last_synced_at';
const FLOWER_EMOJIS = ['🌸', '🌻', '🌺', '🌷', '💐', '🪷', '🌼'];

const INITIAL_DATA = {
  updatedAt: 0,
  jars: {
    spend: 0,
    save: 0,
    give: 0,
  },
  goals: [
    { id: 'goal-1', name: 'LEGO Adventure Set', emoji: '🧱', target: 500, saved: 0 },
  ],
  flowers: [],
  transactions: [],
};

const POKE_LINES = [
  'Hi Theeran! Tap Earn when you get money, and let us grow your garden!',
  'Fun fact: Saving a little bit every week grows into a giant money tree! 🌳',
  'Before buying a toy, ask yourself: Is this a Need or a Want? 🤔',
  'Every Kindness Seed you give blooms a magic flower in your garden! 🌸',
  'Hehe, that tickles! Ready for a smart money adventure? 🌱',
];

function loadInitialState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      return { ...INITIAL_DATA, ...JSON.parse(raw) };
    }
  } catch {
    // ignore corrupted local storage
  }
  return INITIAL_DATA;
}

export default function App() {
  const [data, setData] = useState(loadInitialState);
  const [muted, setMuted] = useState(false);
  const [modal, setModal] = useState(null); // 'earn' | 'spend' | 'save' | 'give' | 'goal' | 'settings'
  const [showTour, setShowTour] = useState(() => !localStorage.getItem(TUTORIAL_DONE_KEY));
  const [mood, setMood] = useState('idle');
  const [sproutyMsg, setSproutyMsg] = useState(
    'Welcome back, Theeran! Ready to earn, save, spend smart, and plant kindness seeds?'
  );

  const [clientId, setClientId] = useState(
    () => localStorage.getItem(CLIENT_ID_KEY) || DEFAULT_GOOGLE_CLIENT_ID
  );
  const [driveToken, setDriveToken] = useState(null);
  const [driveStatus, setDriveStatus] = useState('');
  const [lastSyncedAt, setLastSyncedAt] = useState(
    () => localStorage.getItem(LAST_SYNCED_KEY) || ''
  );
  const lastAutoSavedAtRef = useRef(0);

  const recordSyncTime = (isoTime = new Date().toISOString()) => {
    setLastSyncedAt(isoTime);
    localStorage.setItem(LAST_SYNCED_KEY, isoTime);
  };

  useEffect(() => {
    sound.setMuted(muted);
  }, [muted]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    if (driveToken && data.updatedAt > 0 && data.updatedAt !== lastAutoSavedAtRef.current) {
      lastAutoSavedAtRef.current = data.updatedAt;
      saveToGoogleDrive(data, driveToken)
        .then((res) => {
          recordSyncTime(res?.syncedAt);
          setDriveStatus('✅ Synced to KidsMoneyManager in Google Drive');
        })
        .catch((err) => setDriveStatus(`⚠️ Sync issue: ${err.message}`));
    }
  }, [data, driveToken]);

  const setTempMood = (nextMood, msg) => {
    setMood(nextMood);
    setSproutyMsg(msg);
    setTimeout(() => setMood('idle'), 2600);
  };

  const fireConfetti = (colors = ['#fbbf24', '#34d399', '#f472b6', '#38bdf8']) => {
    confetti({
      particleCount: 70,
      spread: 75,
      origin: { y: 0.65 },
      colors,
    });
  };

  const handleEarn = ({ amount, category, note, split }) => {
    sound.playSplitSuccess();
    fireConfetti(['#fbbf24', '#f59e0b', '#34d399']);
    const tx = {
      id: `tx-${Date.now()}`,
      type: 'earn',
      amount,
      category,
      note: note || `Earned from ${category}`,
      split,
      createdAt: new Date().toISOString(),
    };
    setData((prev) => ({
      ...prev,
      updatedAt: Date.now(),
      jars: {
        spend: prev.jars.spend + split.spend,
        save: prev.jars.save + split.save,
        give: prev.jars.give + split.give,
      },
      transactions: [tx, ...prev.transactions].slice(0, 40),
    }));
    setModal(null);
    setTempMood(
      'happy',
      `Woohoo! +₹${amount}! You put ₹${split.spend} in Wallet, ₹${split.save} in Savings & ₹${split.give} in Seeds!`
    );
  };

  const handleSpend = ({ amount, category, needOrWant, note }) => {
    sound.playSpend();
    const tx = {
      id: `tx-${Date.now()}`,
      type: 'spend',
      amount,
      category,
      needOrWant,
      note: note || `${category} (${needOrWant})`,
      createdAt: new Date().toISOString(),
    };
    setData((prev) => ({
      ...prev,
      updatedAt: Date.now(),
      jars: {
        ...prev.jars,
        spend: Math.max(0, prev.jars.spend - amount),
      },
      transactions: [tx, ...prev.transactions].slice(0, 40),
    }));
    setModal(null);
    setTempMood(
      'sad',
      needOrWant === 'Need'
        ? `Bought a Need (${category}) for ₹${amount}. Smart choice, Theeran!`
        : `Bye-bye ₹${amount} for ${category}! My wallet feels lighter — hope it was super fun!`
    );
  };

  const handleSave = ({ amount, goalId, source }) => {
    let goalCompleted = false;
    let goalName = 'Savings Jar';

    setData((prev) => {
      const nextGoals = prev.goals.map((g) => {
        if (g.id !== goalId) return g;
        goalName = g.name;
        const nextSaved = g.saved + amount;
        if (g.saved < g.target && nextSaved >= g.target) {
          goalCompleted = true;
        }
        return { ...g, saved: nextSaved };
      });

      const tx = {
        id: `tx-${Date.now()}`,
        type: 'save',
        amount,
        category: goalName,
        note: `Saved ₹${amount} for ${goalName}`,
        createdAt: new Date().toISOString(),
      };

      return {
        ...prev,
        updatedAt: Date.now(),
        jars: {
          ...prev.jars,
          spend: source === 'wallet' ? Math.max(0, prev.jars.spend - amount) : prev.jars.spend,
          save: prev.jars.save + amount,
        },
        goals: nextGoals,
        transactions: [tx, ...prev.transactions].slice(0, 40),
      };
    });

    setModal(null);
    if (goalCompleted) {
      sound.playGoalReached();
      fireConfetti(['#34d399', '#fbbf24', '#38bdf8']);
      setTempMood('proud', `🎉 AMAZING! You reached your ${goalName} goal! Your money tree is HUGE!`);
    } else {
      sound.playSave();
      setTempMood('proud', `🌳 Splash! You watered ${goalName} with ₹${amount}! Keep growing!`);
    }
  };

  const handleGive = ({ amount, category, source, note }) => {
    sound.playSeed();
    fireConfetti(['#f472b6', '#ec4899', '#fde047']);
    const flower = FLOWER_EMOJIS[Math.floor(Math.random() * FLOWER_EMOJIS.length)];

    const tx = {
      id: `tx-${Date.now()}`,
      type: 'give',
      amount,
      category,
      note: note || `Kindness Seed: ${category}`,
      createdAt: new Date().toISOString(),
    };

    setData((prev) => ({
      ...prev,
      updatedAt: Date.now(),
      jars: {
        ...prev.jars,
        give: source === 'give' ? Math.max(0, prev.jars.give - amount) : prev.jars.give,
        spend: source === 'wallet' ? Math.max(0, prev.jars.spend - amount) : prev.jars.spend,
      },
      flowers: [
        ...prev.flowers,
        { id: `fl-${Date.now()}`, emoji: flower, label: note || category, amount },
      ],
      transactions: [tx, ...prev.transactions].slice(0, 40),
    }));

    setModal(null);
    setTempMood('kind', `💖 You planted a ₹${amount} Kindness Seed! Look — a ${flower} bloomed in your garden!`);
  };

  const handleCreateGoal = ({ name, target, emoji }) => {
    sound.playCoin();
    setData((prev) => ({
      ...prev,
      updatedAt: Date.now(),
      goals: [...prev.goals, { id: `goal-${Date.now()}`, name, target, emoji, saved: 0 }],
    }));
    setModal(null);
    setTempMood('proud', `🎯 New goal "${emoji} ${name}" for ₹${target}! Let's save for it!`);
  };

  const handleConnectDrive = async () => {
    try {
      setDriveStatus('⏳ Opening Google Sign-In...');
      const token = await connectGoogleDrive(clientId);
      setDriveStatus('⏳ Checking KidsMoneyManager in Google Drive...');
      const remote = await loadFromGoogleDrive(token);
      if (remote && (remote.updatedAt || 0) > (data.updatedAt || 0)) {
        lastAutoSavedAtRef.current = remote.updatedAt || 0;
        setData({ ...INITIAL_DATA, ...remote });
        recordSyncTime();
        setDriveStatus('✅ Loaded latest garden from KidsMoneyManager!');
      } else {
        lastAutoSavedAtRef.current = data.updatedAt || 0;
        const res = await saveToGoogleDrive(data, token);
        recordSyncTime(res?.syncedAt);
        setDriveStatus('✅ Connected & saved to KidsMoneyManager!');
      }
      setDriveToken(token);
      sound.playCoin();
    } catch (err) {
      setDriveStatus(`❌ ${err.message}`);
    }
  };

  const handleSyncNow = async () => {
    if (!driveToken) return handleConnectDrive();
    try {
      setDriveStatus('⏳ Syncing...');
      const res = await saveToGoogleDrive(data, driveToken);
      recordSyncTime(res?.syncedAt);
      setDriveStatus('✅ Synced to KidsMoneyManager!');
      sound.playTap();
    } catch (err) {
      setDriveStatus(`❌ ${err.message}`);
    }
  };

  const totalMoney = data.jars.spend + data.jars.save + data.jars.give;

  return (
    <div className="app-shell">
      {/* Top Bar */}
      <header className="top-bar">
        <div className="brand">
          <div className="brand-badge">🌱</div>
          <div>
            <h1>Theeran&apos;s Money Garden</h1>
            <p>Total Treasure: ₹{totalMoney}</p>
          </div>
        </div>

        <div className="top-actions">
          <button
            className="icon-pill"
            onClick={() => { sound.playTap(); setShowTour(true); }}
            title="Start Sprouty's Guided Tour"
          >
            <HelpCircle size={18} />
            <span>Tour</span>
          </button>

          <button
            className="icon-pill"
            onClick={() => setMuted((m) => !m)}
            title={muted ? 'Unmute sounds' : 'Mute sounds'}
          >
            {muted ? <VolumeX size={18} /> : <Volume2 size={18} />}
            <span>{muted ? 'Muted' : 'Sound'}</span>
          </button>

          <button
            className={`icon-pill ${driveToken ? 'connected' : ''}`}
            onClick={() => { sound.playTap(); setModal('settings'); }}
          >
            <Cloud size={18} />
            <span>{driveToken ? 'Synced' : 'Drive Sync'}</span>
            <Settings size={15} />
          </button>
        </div>
      </header>

      {/* Sprouty Mascot */}
      <Sprouty
        mood={mood}
        message={sproutyMsg}
        onPoke={() => {
          sound.playTap();
          const line = POKE_LINES[Math.floor(Math.random() * POKE_LINES.length)];
          setTempMood('happy', line);
        }}
      />

      {/* Big Tactile Action Buttons */}
      <div className="action-grid">
        <button data-tour="earn-btn" className="big-action-btn btn-earn" onClick={() => { sound.playTap(); setModal('earn'); }}>
          <span className="btn-emoji">🪙</span>
          <span>Earn</span>
        </button>
        <button data-tour="spend-btn" className="big-action-btn btn-spend" onClick={() => { sound.playTap(); setModal('spend'); }}>
          <span className="btn-emoji">🛍️</span>
          <span>Spend</span>
        </button>
        <button data-tour="save-btn" className="big-action-btn btn-save" onClick={() => { sound.playTap(); setModal('save'); }}>
          <span className="btn-emoji">🌳</span>
          <span>Save</span>
        </button>
        <button data-tour="give-btn" className="big-action-btn btn-give" onClick={() => { sound.playTap(); setModal('give'); }}>
          <span className="btn-emoji">🌸</span>
          <span>Give Seeds</span>
        </button>
      </div>

      {/* 3 Money Jars */}
      <section className="jars-grid" data-tour="jars">
        <div className="jar-card jar-spend">
          <div className="jar-header">
            <span className="jar-title">👛 Spend Wallet</span>
            <span>50%</span>
          </div>
          <div className="jar-amount" style={{ color: '#e11d48' }}>₹{data.jars.spend}</div>
          <div className="jar-sub">For snacks, toys & treats</div>
        </div>

        <div className="jar-card jar-save">
          <div className="jar-header">
            <span className="jar-title">🏦 Savings Jar</span>
            <span>30%</span>
          </div>
          <div className="jar-amount" style={{ color: '#059669' }}>₹{data.jars.save}</div>
          <div className="jar-sub">Growing big dreams!</div>
        </div>

        <div className="jar-card jar-give">
          <div className="jar-header">
            <span className="jar-title">🌱 Kindness Seeds</span>
            <span>20%</span>
          </div>
          <div className="jar-amount" style={{ color: '#db2777' }}>₹{data.jars.give}</div>
          <div className="jar-sub">Ready to help others</div>
        </div>
      </section>

      {/* Goals & Kindness Garden */}
      <div className="two-col">
        <section className="panel-card">
          <div className="panel-header">
            <h2>🎯 Savings Goals</h2>
            <button className="small-btn" onClick={() => { sound.playTap(); setModal('goal'); }}>
              <Plus size={14} style={{ verticalAlign: 'middle' }} /> New Goal
            </button>
          </div>

          {data.goals.length === 0 ? (
            <p style={{ color: '#64748b', fontWeight: 700 }}>Tap &ldquo;+ New Goal&rdquo; to pick a dream toy or book!</p>
          ) : (
            data.goals.map((g) => {
              const pct = Math.min(100, Math.round((g.saved / g.target) * 100));
              return (
                <div className="goal-item" key={g.id}>
                  <div className="goal-top">
                    <span>{g.emoji} {g.name}</span>
                    <span>₹{g.saved} / ₹{g.target} ({pct}%)</span>
                  </div>
                  <div className="progress-track">
                    <div className="progress-fill" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })
          )}
        </section>

        <section className="panel-card">
          <div className="panel-header">
            <h2>🌸 Kindness Garden</h2>
            <span className="jar-sub">{data.flowers.length} bloomed</span>
          </div>
          <div className="garden-bed">
            {data.flowers.length === 0 ? (
              <p style={{ color: '#047857', fontWeight: 700, textAlign: 'center', margin: 0 }}>
                Plant a Kindness Seed to bloom your first flower! 🌱
              </p>
            ) : (
              data.flowers.map((f) => (
                <span key={f.id} className="seed-flower" title={`${f.label} (₹${f.amount})`}>
                  {f.emoji}
                </span>
              ))
            )}
          </div>
        </section>
      </div>

      {/* Recent Activity */}
      <section className="panel-card">
        <div className="panel-header">
          <h2>📜 Recent Adventures</h2>
        </div>

        {data.transactions.length === 0 ? (
          <p style={{ color: '#64748b', fontWeight: 700, margin: 0 }}>
            No adventures yet! Tap <strong>Earn</strong> above to add your first coins! 🪙
          </p>
        ) : (
          <div className="tx-list">
            {data.transactions.slice(0, 12).map((tx) => {
              const styleMap = {
                earn: { bg: '#fef3c7', icon: '🪙', color: '#d97706', sign: '+' },
                spend: { bg: '#ffe4e6', icon: '🛍️', color: '#e11d48', sign: '-' },
                save: { bg: '#d1fae5', icon: '🌳', color: '#059669', sign: '→' },
                give: { bg: '#fce7f3', icon: '🌸', color: '#db2777', sign: '💖' },
              }[tx.type] || { bg: '#f1f5f9', icon: '✨', color: '#334155', sign: '' };

              return (
                <div className="tx-row" key={tx.id}>
                  <div className="tx-left">
                    <div className="tx-icon" style={{ background: styleMap.bg }}>{styleMap.icon}</div>
                    <div>
                      <div className="tx-title">{tx.note}</div>
                      <div className="tx-meta">
                        {tx.category}
                        {tx.needOrWant ? ` • ${tx.needOrWant}` : ''}
                      </div>
                    </div>
                  </div>
                  <div className="tx-amt" style={{ color: styleMap.color }}>
                    {styleMap.sign} ₹{tx.amount}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Modals */}
      {modal === 'earn' && <EarnModal onClose={() => setModal(null)} onConfirm={handleEarn} />}
      {modal === 'spend' && (
        <SpendModal maxSpend={data.jars.spend} onClose={() => setModal(null)} onConfirm={handleSpend} />
      )}
      {modal === 'save' && (
        <SaveModal
          maxSpend={data.jars.spend}
          goals={data.goals}
          onClose={() => setModal(null)}
          onConfirm={handleSave}
        />
      )}
      {modal === 'give' && (
        <GiveModal
          maxGive={data.jars.give}
          maxSpend={data.jars.spend}
          onClose={() => setModal(null)}
          onConfirm={handleGive}
        />
      )}
      {modal === 'goal' && (
        <NewGoalModal onClose={() => setModal(null)} onConfirm={handleCreateGoal} />
      )}
      {modal === 'settings' && (
        <SettingsModal
          onClose={() => setModal(null)}
          driveConnected={Boolean(driveToken)}
          driveStatus={driveStatus}
          lastSyncedAt={lastSyncedAt}
          clientId={clientId}
          onSaveClientId={(id) => {
            setClientId(id);
            localStorage.setItem(CLIENT_ID_KEY, id);
          }}
          onConnectDrive={handleConnectDrive}
          onSyncNow={handleSyncNow}
          onExportJson={() => {
            const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'theeran-money-garden-backup.json';
            a.click();
            URL.revokeObjectURL(url);
          }}
          onImportJson={(parsed) => {
            setData({ ...INITIAL_DATA, ...parsed, updatedAt: Date.now() });
            setModal(null);
            setTempMood('happy', 'Backup loaded! Welcome back to your garden!');
          }}
          onResetAll={() => {
            if (window.confirm('Start fresh and clear all coins, goals, and flowers?')) {
              setData({ ...INITIAL_DATA, updatedAt: Date.now() });
              setModal(null);
              setTempMood('idle', 'Fresh soil! Ready to grow a brand new Money Garden!');
            }
          }}
        />
      )}
      <TutorialTour
        isOpen={showTour}
        muted={muted}
        onClose={() => {
          localStorage.setItem(TUTORIAL_DONE_KEY, '1');
          setShowTour(false);
        }}
      />
    </div>
  );
}
