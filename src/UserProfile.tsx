import React, { useState, useRef } from 'react';
import { useAuth } from './AuthContext';
import { Camera, LogOut, User, Mail, Calendar, X, Check } from 'lucide-react';

interface UserProfileProps {
  onClose?: () => void;
}

const UserProfile: React.FC<UserProfileProps> = ({ onClose }) => {
  const { currentUser, userProfile, signOut, updateUserPhoto, updateUserProfile } = useAuth();
  const [uploading, setUploading] = useState(false);
  const [editingName, setEditingName] = useState(false);
  const [newName, setNewName] = useState(currentUser?.displayName || '');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Vérifier le type de fichier
    if (!file.type.startsWith('image/')) {
      setError('Veuillez sélectionner une image');
      setTimeout(() => setError(''), 3000);
      return;
    }

    // Vérifier la taille (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      setError('L\'image doit faire moins de 5MB');
      setTimeout(() => setError(''), 3000);
      return;
    }

    setUploading(true);
    setError('');

    try {
      await updateUserPhoto(file);
      setMessage('✅ Photo mise à jour !');
      setTimeout(() => setMessage(''), 3000);
    } catch (err) {
      setError('Erreur lors du téléchargement');
      setTimeout(() => setError(''), 3000);
    } finally {
      setUploading(false);
    }
  };

  const handleNameUpdate = async () => {
    if (!newName.trim()) {
      setError('Le nom ne peut pas être vide');
      return;
    }

    try {
      await updateUserProfile(newName.trim());
      setEditingName(false);
      setMessage('✅ Nom mis à jour !');
      setTimeout(() => setMessage(''), 3000);
    } catch (err) {
      setError('Erreur lors de la mise à jour');
      setTimeout(() => setError(''), 3000);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut();
      if (onClose) onClose();
    } catch (err) {
      setError('Erreur lors de la déconnexion');
    }
  };

  if (!currentUser) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50 p-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-2xl shadow-xl p-6 mb-6">
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-2xl font-bold text-gray-800">Mon Profil</h1>
            {onClose && (
              <button
                onClick={onClose}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-6 h-6 text-gray-600" />
              </button>
            )}
          </div>

          {/* Photo de profil */}
          <div className="flex flex-col items-center mb-6">
            <div className="relative group">
              {currentUser.photoURL ? (
                <img
                  src={currentUser.photoURL}
                  alt="Photo de profil"
                  className="w-32 h-32 rounded-full object-cover border-4 border-purple-200"
                />
              ) : (
                <div className="w-32 h-32 rounded-full bg-gradient-to-br from-purple-400 to-pink-400 flex items-center justify-center border-4 border-purple-200">
                  <User className="w-16 h-16 text-white" />
                </div>
              )}
              
              <button
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
                className="absolute bottom-0 right-0 p-2 bg-purple-500 text-white rounded-full shadow-lg hover:bg-purple-600 transition-all disabled:opacity-50 group-hover:scale-110"
              >
                {uploading ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <Camera className="w-5 h-5" />
                )}
              </button>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handlePhotoUpload}
                className="hidden"
              />
            </div>
            <p className="text-xs text-gray-500 mt-2">Cliquez sur l'icône pour changer votre photo</p>
          </div>

          {/* Informations */}
          <div className="space-y-4">
            {/* Nom */}
            <div className="bg-gray-50 rounded-xl p-4">
              <div className="flex items-center justify-between mb-2">
                <label className="text-sm font-semibold text-gray-600 flex items-center gap-2">
                  <User className="w-4 h-4" />
                  Nom d'utilisateur
                </label>
                {!editingName ? (
                  <button
                    onClick={() => {
                      setEditingName(true);
                      setNewName(currentUser.displayName || '');
                    }}
                    className="text-xs text-purple-600 hover:text-purple-700 font-semibold"
                  >
                    Modifier
                  </button>
                ) : (
                  <div className="flex gap-2">
                    <button
                      onClick={handleNameUpdate}
                      className="p-1 bg-green-500 text-white rounded hover:bg-green-600"
                    >
                      <Check className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setEditingName(false)}
                      className="p-1 bg-red-500 text-white rounded hover:bg-red-600"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
              {editingName ? (
                <input
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-full px-3 py-2 border-2 border-purple-300 rounded-lg focus:border-purple-500 focus:outline-none"
                  placeholder="Votre nom"
                />
              ) : (
                <p className="text-gray-800 font-medium">{currentUser.displayName || 'Non renseigné'}</p>
              )}
            </div>

            {/* Email */}
            <div className="bg-gray-50 rounded-xl p-4">
              <label className="text-sm font-semibold text-gray-600 flex items-center gap-2 mb-2">
                <Mail className="w-4 h-4" />
                Email
              </label>
              <p className="text-gray-800 font-medium">{currentUser.email}</p>
            </div>

            {/* Date de création */}
            {userProfile?.createdAt && (
              <div className="bg-gray-50 rounded-xl p-4">
                <label className="text-sm font-semibold text-gray-600 flex items-center gap-2 mb-2">
                  <Calendar className="w-4 h-4" />
                  Membre depuis
                </label>
                <p className="text-gray-800 font-medium">
                  {new Date(userProfile.createdAt).toLocaleDateString('fr-FR', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })}
                </p>
              </div>
            )}
          </div>

          {/* Messages */}
          {message && (
            <div className="mt-4 p-3 bg-green-100 text-green-700 rounded-lg text-sm text-center">
              {message}
            </div>
          )}
          {error && (
            <div className="mt-4 p-3 bg-red-100 text-red-700 rounded-lg text-sm text-center">
              {error}
            </div>
          )}

          {/* Bouton de déconnexion */}
          <button
            onClick={handleSignOut}
            className="w-full mt-6 px-6 py-3 bg-red-500 hover:bg-red-600 text-white font-bold rounded-xl transition-all flex items-center justify-center gap-2"
          >
            <LogOut className="w-5 h-5" />
            Se déconnecter
          </button>
        </div>

        {/* Info supplémentaires */}
        <div className="bg-white rounded-2xl shadow-xl p-6">
          <h2 className="text-lg font-bold text-gray-800 mb-4">À propos de vos données</h2>
          <div className="space-y-3 text-sm text-gray-600">
            <p>✅ Votre photo de profil est stockée de manière sécurisée</p>
            <p>✅ Vous pouvez modifier vos informations à tout moment</p>
            <p>✅ Vos données sont protégées par Firebase</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserProfile;
