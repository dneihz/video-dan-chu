import React, { useState, useEffect } from 'react';
import { UserAccount } from '../types';
import { getUsers, saveUser, deleteUser } from '../services/storageService';
import { X, UserPlus, Trash2, Shield, User, Loader2 } from 'lucide-react';

interface UserManagerProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: UserAccount;
}

const UserManager: React.FC<UserManagerProps> = ({ isOpen, onClose, currentUser }) => {
  const [users, setUsers] = useState<UserAccount[]>([]);
  const [newUsername, setNewUsername] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      loadUsers();
    }
  }, [isOpen]);

  const loadUsers = async () => {
    setLoading(true);
    const data = await getUsers();
    setUsers(data);
    setLoading(false);
  };

  if (!isOpen) return null;

  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    const usernameClean = newUsername.trim();
    
    if (!usernameClean || !newPassword) {
      setError('Vui lòng nhập đầy đủ thông tin');
      return;
    }

    setLoading(true);
    const success = await saveUser({
      username: usernameClean,
      password: newPassword,
      role: 'user'
    });

    if (success) {
      await loadUsers();
      setNewUsername('');
      setNewPassword('');
      setError('');
    } else {
      setLoading(false);
      setError('Tên người dùng đã tồn tại hoặc lỗi kết nối');
    }
  };

  const handleDelete = async (username: string) => {
    if (window.confirm(`Xóa người dùng "${username}"? Hành động này sẽ xóa vĩnh viễn tài khoản và tất cả video của họ.`)) {
      setLoading(true);
      await deleteUser(username);
      await loadUsers();
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="w-full max-w-md bg-white rounded-xl shadow-2xl overflow-hidden">
        <div className="flex justify-between items-center p-4 border-b border-gray-100 bg-gray-50">
          <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">
            <Shield size={20} className="text-blue-600" /> Quản Lý Người Dùng
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X size={24} />
          </button>
        </div>

        <div className="p-4">
          {/* Add User Form */}
          <form onSubmit={handleAddUser} className="mb-6 bg-blue-50 p-4 rounded-lg border border-blue-100">
            <h3 className="text-sm font-semibold text-blue-800 mb-3 flex items-center gap-2">
              <UserPlus size={16} /> Tạo người dùng mới
            </h3>
            <div className="space-y-3">
              <input
                type="text"
                placeholder="Tên đăng nhập"
                value={newUsername}
                onChange={(e) => setNewUsername(e.target.value)}
                className="w-full px-3 py-2 border rounded bg-white text-sm focus:ring-2 focus:ring-blue-500 outline-none"
              />
              <input
                type="password"
                placeholder="Mật khẩu"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full px-3 py-2 border rounded bg-white text-sm focus:ring-2 focus:ring-blue-500 outline-none"
              />
              {error && <p className="text-red-500 text-xs">{error}</p>}
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 rounded text-sm font-medium transition-colors flex justify-center items-center"
              >
                {loading ? <Loader2 size={16} className="animate-spin" /> : 'Thêm Người Dùng'}
              </button>
            </div>
          </form>

          {/* User List */}
          <div className="max-h-60 overflow-y-auto">
            <h3 className="text-sm font-semibold text-gray-700 mb-2">Danh sách người dùng</h3>
            {loading && users.length === 0 ? (
               <div className="flex justify-center p-4"><Loader2 className="animate-spin text-blue-600"/></div>
            ) : (
              <div className="space-y-2">
                {users.map((u) => (
                  <div key={u.username} className="flex items-center justify-between p-3 bg-gray-50 rounded border border-gray-100">
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-full ${u.role === 'admin' ? 'bg-red-100 text-red-600' : 'bg-gray-200 text-gray-600'}`}>
                        {u.role === 'admin' ? <Shield size={16} /> : <User size={16} />}
                      </div>
                      <div>
                        <p className="font-medium text-sm text-gray-900">{u.username}</p>
                        <p className="text-xs text-gray-500 capitalize">{u.role}</p>
                      </div>
                    </div>
                    
                    {u.username !== 'admin' && u.username !== currentUser.username && (
                      <button
                        type="button"
                        onClick={() => handleDelete(u.username)}
                        className="text-gray-400 hover:text-red-600 p-1.5 rounded hover:bg-red-50 transition-all"
                        title="Xóa người dùng"
                      >
                        <Trash2 size={16} />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserManager;