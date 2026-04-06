import React from 'react';
import { motion } from 'framer-motion';

const StatCard = ({ title, value, subtitle, icon, color }) => {
  return (
    <motion.div
      className="card stat-card"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45 }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h4 style={{ marginBottom: 8 }}>{title}</h4>
          <div style={{ fontSize: 28, fontWeight: 800 }}>{value}</div>
          {subtitle && <div style={{ color: 'var(--accent)', marginTop: 8 }}>{subtitle}</div>}
        </div>
        <div style={{ background: color || 'rgba(37,99,235,0.12)', padding: 12, borderRadius: 12 }}>
          {icon}
        </div>
      </div>
    </motion.div>
  );
};

export default StatCard;
