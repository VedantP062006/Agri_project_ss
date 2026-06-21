'use client';

import { useState } from 'react';
import { useNotif } from '@/lib/providers';
import Link from 'next/link';

const TYPE_CONFIG = {
  success: { icon: 'fa-check-circle',       color: '#2d6a4f', bg: '#edf7f1', label: 'Order' },
  info:    { icon: 'fa-info-circle',         color: '#2980b9', bg: '#eaf4fc', label: 'Info'  },
  warning: { icon: 'fa-exclamation-triangle',color: '#d68910', bg: '#fef9e7', label: 'Alert' },
  error:   { icon: 'fa-times-circle',        color: '#c0392b', bg: '#fdf2f0', label: 'Error' },
};

export default function NotificationsPage() {
  const { notifs, markAllRead, dismissNotif } = useNotif();
  const [activeTab, setActiveTab] = useState('all'); // 'all' | 'unread' | 'read'

  const unread = notifs.filter((n) => !n.read);
  const read   = notifs.filter((n) => n.read);

  const displayed =
    activeTab === 'unread' ? unread :
    activeTab === 'read'   ? read   :
    notifs;

  return (
    <div className="np-page-wrap">

      {/* ── Premium Hero Header ── */}
      <div className="np-hero">
        <div className="np-hero-bg-blob blob-1" />
        <div className="np-hero-bg-blob blob-2" />
        <div className="container np-hero-inner">
          <div className="np-hero-icon-wrap">
            <i className="fas fa-bell" />
            {unread.length > 0 && (
              <span className="np-hero-badge">{unread.length}</span>
            )}
          </div>
          <div>
            <h1 className="np-hero-title">Notifications</h1>
            <p className="np-hero-sub">
              {notifs.length === 0
                ? "You're all caught up! 🎉"
                : `${unread.length} unread · ${notifs.length} total`}
            </p>
          </div>
          <div className="np-hero-actions">
            {unread.length > 0 && (
              <button className="np-btn-pill np-btn-read" onClick={markAllRead}>
                <i className="fas fa-check-double" /> Mark all read
              </button>
            )}
            {notifs.length > 0 && (
              <button
                className="np-btn-pill np-btn-clear"
                onClick={() => notifs.forEach((n) => dismissNotif(n.id))}
              >
                <i className="fas fa-trash-alt" /> Clear all
              </button>
            )}
            <Link href="/" className="np-btn-pill np-btn-home">
              <i className="fas fa-home" />
            </Link>
          </div>
        </div>
      </div>

      {/* ── Content ── */}
      <div className="container np-content">

        {/* Tab Bar */}
        {notifs.length > 0 && (
          <div className="np-tabs">
            {[
              { id: 'all',    label: 'All',    count: notifs.length },
              { id: 'unread', label: 'Unread', count: unread.length },
              { id: 'read',   label: 'Read',   count: read.length   },
            ].map((tab) => (
              <button
                key={tab.id}
                className={`np-tab ${activeTab === tab.id ? 'np-tab-active' : ''}`}
                onClick={() => setActiveTab(tab.id)}
              >
                {tab.label}
                {tab.count > 0 && (
                  <span className="np-tab-count">{tab.count}</span>
                )}
              </button>
            ))}
          </div>
        )}

        {/* Empty State */}
        {displayed.length === 0 && (
          <div className="np-empty">
            <div className="np-empty-icon-wrap">
              <i className="fas fa-bell-slash" />
            </div>
            <h2 className="np-empty-title">
              {activeTab === 'unread' ? 'No unread notifications' :
               activeTab === 'read'   ? 'No read notifications yet' :
               'No notifications yet'}
            </h2>
            <p className="np-empty-sub">
              {activeTab === 'all'
                ? 'When you get notifications, they\'ll appear here.'
                : 'Switch to another tab to see more.'}
            </p>
            {activeTab === 'all' && (
              <Link href="/plants" className="np-btn-cta">
                <i className="fas fa-store" /> Visit our Store
              </Link>
            )}
          </div>
        )}

        {/* Notification List */}
        {displayed.length > 0 && (
          <ul className="np-list">
            {displayed.map((notif, idx) => (
              <NotifCard
                key={notif.id}
                notif={notif}
                onDismiss={dismissNotif}
                delay={idx * 50}
              />
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function NotifCard({ notif, onDismiss, delay }) {
  const cfg = TYPE_CONFIG[notif.type] || TYPE_CONFIG.info;

  return (
    <li
      className={`np-card ${notif.read ? 'np-card-read' : 'np-card-unread'}`}
      style={{ animationDelay: `${delay}ms` }}
    >
      {/* Left accent bar */}
      {!notif.read && (
        <div className="np-card-accent" style={{ background: cfg.color }} />
      )}

      {/* Icon */}
      <div
        className="np-card-icon"
        style={{ background: cfg.bg, color: cfg.color }}
      >
        <i className={`fas ${cfg.icon}`} />
      </div>

      {/* Body */}
      <div className="np-card-body">
        <div className="np-card-header-row">
          <span className="np-card-type-badge" style={{ background: cfg.bg, color: cfg.color }}>
            {cfg.label}
          </span>
          {!notif.read && <span className="np-card-new-dot" />}
        </div>
        <p className="np-card-msg">{notif.message}</p>
        <span className="np-card-time">
          <i className="fas fa-clock" /> {notif.time}
        </span>
      </div>

      {/* Dismiss */}
      <button
        className="np-card-dismiss"
        onClick={() => onDismiss(notif.id)}
        aria-label="Dismiss notification"
        title="Dismiss"
      >
        <i className="fas fa-times" />
      </button>
    </li>
  );
}
