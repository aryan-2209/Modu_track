import React, { useState, useEffect } from 'react';
import { logsService } from '../services/apiService';
import '../styles/logs.css';

function Logs() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    status: '',
    action: ''
  });

  useEffect(() => {
    fetchLogs();
  }, [filters]);

  const fetchLogs = async () => {
    try {
      setLoading(true);
      const response = await logsService.getAll({
        ...filters,
        limit: 100
      });
      setLogs(response.data.logs);
    } catch (error) {
      console.error('Error fetching logs:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="logs-page">
      <h1>Device Logs</h1>

      <div className="filters">
        <select
          value={filters.status}
          onChange={(e) => setFilters({ ...filters, status: e.target.value })}
          className="filter-select"
        >
          <option value="">All Status</option>
          <option value="success">Success</option>
          <option value="failed">Failed</option>
          <option value="pending">Pending</option>
        </select>

        <select
          value={filters.action}
          onChange={(e) => setFilters({ ...filters, action: e.target.value })}
          className="filter-select"
        >
          <option value="">All Actions</option>
          <option value="read">Read</option>
          <option value="write">Write</option>
          <option value="configure">Configure</option>
          <option value="reboot">Reboot</option>
          <option value="status_check">Status Check</option>
          <option value="error">Error</option>
        </select>
      </div>

      <div className="logs-table">
        {loading ? (
          <div className="loading">Loading logs...</div>
        ) : logs.length === 0 ? (
          <div className="empty-state">No logs found</div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Device</th>
                <th>Action</th>
                <th>Status</th>
                <th>Execution Time</th>
                <th>Timestamp</th>
              </tr>
            </thead>
            <tbody>
              {logs.map(log => (
                <tr key={log._id} className={`status-${log.status}`}>
                  <td>{log.deviceName}</td>
                  <td>{log.action}</td>
                  <td>
                    <span className={`badge badge-${log.status}`}>
                      {log.status}
                    </span>
                  </td>
                  <td>{log.executionTime ? `${log.executionTime}ms` : 'N/A'}</td>
                  <td>{new Date(log.timestamp).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

export default Logs;
