
import React, { useState } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { SearchMinusIcon, BoxIcon, UserIcon, PlusCircleIcon, CogIcon, CheckCircleIcon, LogoIcon } from '../components/Icons';
import { useAuth } from '../contexts/AuthContext';
import { useItems } from '../contexts/ItemContext';
import { Item, ItemCategory, ItemStatus } from '../types';
import Modal from '../components/Modal';
import { ITEM_CATEGORIES } from '../constants';
import { useNotification } from '../contexts/NotificationContext';

// Side Navigation Component for Desktop
const SideNav: React.FC<{ activeTab: string, setActiveTab: (tab: 'lost' | 'found' | 'profile') => void }> = ({ activeTab, setActiveTab }) => {
    const { t } = useLanguage();

    const navItems = [
        { id: 'lost', label: t('lostItems'), icon: SearchMinusIcon },
        { id: 'found', label: t('foundItems'), icon: BoxIcon },
        { id: 'profile', label: t('profile'), icon: UserIcon },
    ];

    return (
        <div className="w-64 bg-slate-100 h-full p-4 flex flex-col border-r">
            <div className="flex items-center gap-3 mb-8 px-2">
                <LogoIcon className="w-10 h-10 text-blue-900"/>
                <h1 className="text-2xl font-bold text-blue-900 tracking-tight">{t('appName')}</h1>
            </div>
            <nav className="flex-grow">
                {navItems.map(item => {
                    const isActive = activeTab === item.id;
                    return (
                        <button
                            key={item.id}
                            onClick={() => setActiveTab(item.id as 'lost' | 'found' | 'profile')}
                            className={`flex items-center w-full px-4 py-3 my-1 rounded-lg text-left transition-colors ${
                                isActive
                                    ? 'bg-blue-600 text-white shadow'
                                    : 'text-gray-700 hover:bg-slate-200'
                            }`}
                        >
                            <item.icon className="w-6 h-6 mr-3" />
                            <span className="font-semibold">{item.label}</span>
                        </button>
                    );
                })}
            </nav>
        </div>
    );
};


// Main Page Component
const MainPage: React.FC = () => {
    const [activeTab, setActiveTab] = useState<'lost' | 'found' | 'profile'>('lost');

    return (
        <div className="flex h-screen">
            <aside className="hidden md:flex flex-shrink-0">
                <SideNav activeTab={activeTab} setActiveTab={setActiveTab} />
            </aside>
            <main className="flex-grow overflow-y-auto pb-24 md:pb-4">
                {activeTab === 'lost' && <FeedPage statusFilter={ItemStatus.Lost} />}
                {activeTab === 'found' && <FeedPage statusFilter={ItemStatus.Found} />}
                {activeTab === 'profile' && <ProfilePage />}
            </main>
            <nav className="md:hidden">
                <BottomNav activeTab={activeTab} setActiveTab={setActiveTab} />
            </nav>
        </div>
    );
};

// Feed Page Component
const FeedPage: React.FC<{ statusFilter: ItemStatus }> = ({ statusFilter }) => {
    const { items, addItem } = useItems();
    const { t } = useLanguage();
    const { currentUser } = useAuth();
    const { showNotification } = useNotification();
    const [isReportModalOpen, setReportModalOpen] = useState(false);
    const [isDetailModalOpen, setDetailModalOpen] = useState(false);
    const [selectedItem, setSelectedItem] = useState<Item | null>(null);
    const [categoryFilter, setCategoryFilter] = useState<ItemCategory | 'all'>('all');
    const [searchQuery, setSearchQuery] = useState('');

    const filteredItems = items.filter(item => 
        item.status === statusFilter &&
        (categoryFilter === 'all' || item.category === categoryFilter) &&
        item.name.toLowerCase().includes(searchQuery.toLowerCase())
    ).sort((a, b) => (a.isResolved ? 1 : -1) - (b.isResolved ? 1 : -1));


    const handleItemClick = (item: Item) => {
        setSelectedItem(item);
        setDetailModalOpen(true);
    };

    const handleReportSubmit = (newItemData: Omit<Item, 'id' | 'reporterName' | 'status'>) => {
        if (!currentUser) return;
        const newItem: Item = {
            ...newItemData,
            id: Date.now().toString(),
            status: statusFilter,
            reporterName: currentUser.fullName,
            isResolved: false,
        };
        addItem(newItem);
        setReportModalOpen(false);
        showNotification(t('reportSuccess'));
        const notifTitle = statusFilter === ItemStatus.Lost ? t('newLostItemNotif') : t('newFoundItemNotif');
        // This would be a push notification in a real app
        setTimeout(() => showNotification(`${notifTitle}: ${newItem.name}`), 3500);
    };

    return (
        <div className="p-4 md:p-6">
            <header className="mb-4">
                <h1 className="text-3xl font-bold text-blue-900">{statusFilter === ItemStatus.Lost ? t('lostItems') : t('foundItems')}</h1>
                <div className="mt-4 flex flex-col sm:flex-row gap-2">
                    <input type="text" placeholder={t('searchByName')} value={searchQuery} onChange={e => setSearchQuery(e.target.value)} className="flex-grow w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" />
                    <select value={categoryFilter} onChange={e => setCategoryFilter(e.target.value as ItemCategory | 'all')} className="px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500">
                        <option value="all">{t('allCategories')}</option>
                        {ITEM_CATEGORIES.map(cat => <option key={cat} value={cat}>{t(cat)}</option>)}
                    </select>
                </div>
            </header>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
                {filteredItems.map(item => <ItemCard key={item.id} item={item} onClick={() => handleItemClick(item)} />)}
            </div>

            <button onClick={() => setReportModalOpen(true)} className="fixed bottom-24 right-5 md:bottom-8 md:right-8 bg-blue-600 text-white rounded-full p-4 shadow-lg hover:bg-blue-700 transition z-30">
                <PlusCircleIcon className="w-8 h-8"/>
            </button>

            <Modal isOpen={isReportModalOpen} onClose={() => setReportModalOpen(false)} title={statusFilter === ItemStatus.Lost ? t('reportLost') : t('reportFound')}>
                <ReportItemForm status={statusFilter} onSubmit={handleReportSubmit} />
            </Modal>

            <Modal isOpen={isDetailModalOpen} onClose={() => setDetailModalOpen(false)} title={t('details')}>
                {selectedItem && <ItemDetail item={selectedItem} />}
            </Modal>
        </div>
    );
};

// Item Card Component
const ItemCard: React.FC<{ item: Item; onClick: () => void; isMyPost?: boolean; onToggleResolve?: (itemId: string) => void; }> = ({ item, onClick, isMyPost, onToggleResolve }) => {
    const { t } = useLanguage();
    const isLost = item.status === ItemStatus.Lost;

    const handleToggleResolve = (e: React.MouseEvent) => {
        e.stopPropagation();
        if (onToggleResolve) {
            onToggleResolve(item.id);
        }
    };

    return (
        <div onClick={onClick} className="bg-slate-50 border rounded-lg shadow-sm overflow-hidden hover:shadow-md transition cursor-pointer relative">
            {item.isResolved && (
                <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center z-10">
                    <div className="text-white text-center p-2 bg-green-600 rounded-lg shadow-lg">
                        <CheckCircleIcon className="w-10 h-10 mx-auto mb-1"/>
                        <span className="font-bold text-lg tracking-wider">{t('resolved')}</span>
                    </div>
                </div>
            )}
            <div className={`flex gap-4 p-4 ${item.isResolved ? 'filter grayscale' : ''}`}>
                <img src={item.photo} alt={item.name} className="w-24 h-24 object-cover rounded-md flex-shrink-0" />
                <div className="flex-grow">
                    <div className={`text-sm font-bold ${isLost ? 'text-red-500' : 'text-green-500'} flex items-center`}>
                        <span className={`w-2.5 h-2.5 rounded-full mr-2 ${isLost ? 'bg-red-500' : 'bg-green-500'}`}></span>
                        {isLost ? t('lostStatus') : t('foundStatus')}
                    </div>
                    <h3 className="text-lg font-semibold text-gray-800">{item.name}</h3>
                    <p className="text-sm text-gray-500">{item.location}</p>
                    <p className="text-xs text-gray-400 mt-1">{new Date(item.date).toLocaleDateString()}</p>
                </div>
            </div>
            {isMyPost && onToggleResolve && !item.isResolved && (
                 <div className="p-2 bg-slate-100">
                    <button 
                        onClick={handleToggleResolve}
                        className="w-full text-sm font-semibold py-2 rounded-md transition bg-green-500 hover:bg-green-600 text-white"
                    >
                        {t('markAsResolved')}
                    </button>
                 </div>
            )}
        </div>
    );
};


// Item Detail Component (in Modal)
const ItemDetail: React.FC<{ item: Item }> = ({ item }) => {
    const { t } = useLanguage();
    const isLost = item.status === ItemStatus.Lost;
    return (
        <div className="space-y-4">
            {item.isResolved && (
                <div className="p-3 bg-green-100 text-green-800 rounded-lg text-center font-semibold flex items-center justify-center gap-2">
                    <CheckCircleIcon className="w-5 h-5"/>
                    <span>{t('statusResolved')}</span>
                </div>
            )}
            <img src={item.photo} alt={item.name} className={`w-full h-48 object-cover rounded-lg ${item.isResolved ? 'filter grayscale' : ''}`} />
            <h2 className="text-2xl font-bold">{item.name}</h2>
            <div className={`text-lg font-bold ${isLost ? 'text-red-600' : 'text-green-600'}`}>
                {isLost ? `🔴 ${t('lostStatus')}` : `🟢 ${t('foundStatus')}`}
            </div>
            <p><strong className="font-semibold">{t('itemCategory')}:</strong> {t(item.category)}</p>
            <p><strong className="font-semibold">{isLost ? t('lastSeenLocation') : t('foundLocation')}:</strong> {item.location}</p>
            <p><strong className="font-semibold">{isLost ? t('dateOfLoss') : t('dateFound')}:</strong> {new Date(item.date).toLocaleDateString()}</p>
            <p className="text-gray-700 whitespace-pre-wrap">{item.description}</p>
            <a 
              href={!item.isResolved ? `tel:${item.reporterPhone}` : undefined} 
              onClick={(e) => item.isResolved && e.preventDefault()}
              className={`w-full text-center block text-white py-2 rounded-md transition ${item.isResolved ? 'bg-gray-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700'}`}
              aria-disabled={item.isResolved}
            >
                {isLost ? t('contactReporter') : t('contactFinder')} ({item.reporterPhone})
            </a>
        </div>
    );
};

// Report Item Form Component
const ReportItemForm: React.FC<{ status: ItemStatus, onSubmit: (data: Omit<Item, 'id' | 'reporterName' | 'status' | 'isResolved'>) => void }> = ({ status, onSubmit }) => {
    const { t } = useLanguage();
    const [name, setName] = useState('');
    const [category, setCategory] = useState<ItemCategory | ''>('');
    const [description, setDescription] = useState('');
    const [location, setLocation] = useState('');
    const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
    const [photo, setPhoto] = useState<string | undefined>(undefined);
    const [reporterPhone, setReporterPhone] = useState('');

    const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const reader = new FileReader();
            reader.onload = (event) => {
                setPhoto(event.target?.result as string);
            };
            reader.readAsDataURL(e.target.files[0]);
        }
    };
    
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!category) {
            alert(t('requiredField'));
            return;
        }
        onSubmit({ name, category, description, location, date, photo, reporterPhone });
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <input type="text" placeholder={t('itemName')} value={name} onChange={e => setName(e.target.value)} className="w-full px-4 py-2 border rounded-md" required />
            <select value={category} onChange={e => setCategory(e.target.value as ItemCategory)} className="w-full px-4 py-2 border rounded-md" required>
                <option value="" disabled>{t('selectCategory')}</option>
                {ITEM_CATEGORIES.map(cat => <option key={cat} value={cat}>{t(cat)}</option>)}
            </select>
            <textarea placeholder={t('itemDescription')} value={description} onChange={e => setDescription(e.target.value)} className="w-full px-4 py-2 border rounded-md" rows={3} required />
            <input type="text" placeholder={status === ItemStatus.Lost ? t('lastSeenLocation') : t('foundLocation')} value={location} onChange={e => setLocation(e.target.value)} className="w-full px-4 py-2 border rounded-md" required />
            <input type="date" value={date} onChange={e => setDate(e.target.value)} className="w-full px-4 py-2 border rounded-md" required />
            <input type="tel" placeholder={t('phoneNumber')} value={reporterPhone} onChange={e => setReporterPhone(e.target.value)} className="w-full px-4 py-2 border rounded-md" required />
            <div>
                <label className="block text-sm font-medium text-gray-700">{t('uploadPhoto')}</label>
                <input type="file" accept="image/*" onChange={handlePhotoUpload} className="mt-1 block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"/>
                {photo && <img src={photo} alt="Preview" className="mt-2 w-32 h-32 object-cover rounded-md" />}
            </div>
            <button type="submit" className="w-full bg-blue-600 text-white py-2 rounded-md hover:bg-blue-700 transition">{t('submitReport')}</button>
        </form>
    );
};

// Profile Page Component
const ProfilePage: React.FC = () => {
    const { currentUser, updateUser } = useAuth();
    const { t } = useLanguage();
    const { items, toggleItemResolved } = useItems();
    const { showNotification } = useNotification();
    const [isEditing, setIsEditing] = useState(false);
    const [isSettingsOpen, setSettingsOpen] = useState(false);
    const [formData, setFormData] = useState(currentUser);
    const [isDetailModalOpen, setDetailModalOpen] = useState(false);
    const [selectedItem, setSelectedItem] = useState<Item | null>(null);
    
    if (!currentUser || !formData) return null;

    const userItems = items.filter(item => item.reporterName === currentUser.fullName)
                           .sort((a, b) => (a.isResolved ? 1 : -1) - (b.isResolved ? 1 : -1));


    const handleItemClick = (item: Item) => {
        setSelectedItem(item);
        setDetailModalOpen(true);
    };
    
    const handleToggleResolve = (itemId: string) => {
        const item = items.find(i => i.id === itemId);
        if (item) {
            toggleItemResolved(itemId);
            showNotification(item.isResolved ? t('itemReopened') : t('itemMarkedAsResolved'));
        }
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
    };

    const handleSave = () => {
        updateUser(formData);
        setIsEditing(false);
    };

    const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
         if (e.target.files && e.target.files[0]) {
            const reader = new FileReader();
            reader.onload = (event) => {
                 setFormData({ ...formData, profilePic: event.target?.result as string });
            };
            reader.readAsDataURL(e.target.files[0]);
        }
    };

    return (
        <div className="p-4 md:p-6">
            <header className="flex justify-between items-center mb-6 max-w-4xl mx-auto">
                <h1 className="text-3xl font-bold text-blue-900">{t('profile')}</h1>
                <button onClick={() => setSettingsOpen(true)} className="text-blue-800">
                    <CogIcon className="w-7 h-7" />
                </button>
            </header>
            <div className="flex flex-col items-center space-y-4 max-w-lg mx-auto">
                 <div className="relative">
                    <img src={formData.profilePic || `https://picsum.photos/seed/${currentUser.id}/200`} alt="Profile" className="w-32 h-32 rounded-full object-cover border-4 border-blue-200" />
                    {isEditing && (
                        <label htmlFor="photo-upload" className="absolute bottom-0 right-0 bg-blue-600 p-2 rounded-full cursor-pointer hover:bg-blue-700">
                           <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-white" viewBox="0 0 20 20" fill="currentColor"><path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" /></svg>
                           <input id="photo-upload" type="file" className="hidden" onChange={handlePhotoChange} accept="image/*" />
                        </label>
                    )}
                </div>

                {isEditing ? (
                    <div className="w-full space-y-2">
                        <input name="fullName" value={formData.fullName} onChange={handleInputChange} className="w-full p-2 border rounded" placeholder={t('fullName')} />
                        <input name="department" value={formData.department || ''} onChange={handleInputChange} className="w-full p-2 border rounded" placeholder={t('department')} />
                        <input name="faculty" value={formData.faculty || ''} onChange={handleInputChange} className="w-full p-2 border rounded" placeholder={t('faculty')} />
                        <input name="university" value={formData.university || ''} onChange={handleInputChange} className="w-full p-2 border rounded" placeholder={t('university')} />
                        <input name="phone" value={formData.phone || ''} onChange={handleInputChange} className="w-full p-2 border rounded" placeholder={t('phoneNumber')} />
                        <input name="entryYear" type="number" value={formData.entryYear || ''} onChange={handleInputChange} className="w-full p-2 border rounded" placeholder={t('entryYear')} />
                        <button onClick={handleSave} className="w-full bg-blue-600 text-white py-2 rounded-md">{t('saveChanges')}</button>
                        <button onClick={() => { setIsEditing(false); setFormData(currentUser); }} className="w-full bg-gray-300 text-gray-800 py-2 rounded-md mt-2">Cancel</button>
                    </div>
                ) : (
                    <div className="text-center">
                        <h2 className="text-2xl font-bold">{currentUser.fullName}</h2>
                        <p className="text-gray-600">{currentUser.email}</p>
                        <p className="text-gray-500 mt-2">{currentUser.department}, {currentUser.faculty}</p>
                        <p className="text-gray-500">{currentUser.university} - {t('entryYear')} {currentUser.entryYear}</p>
                        <p className="text-gray-500">{currentUser.phone}</p>
                        <button onClick={() => setIsEditing(true)} className="mt-4 bg-blue-100 text-blue-800 font-semibold px-6 py-2 rounded-full">{t('editProfile')}</button>
                    </div>
                )}
            </div>

            <div className="mt-8 border-t pt-6 max-w-4xl mx-auto">
                <h3 className="text-xl font-bold text-blue-900 mb-4">{t('myPosts')}</h3>
                {userItems.length > 0 ? (
                    <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
                        {userItems.map(item => (
                            <ItemCard key={item.id} item={item} onClick={() => handleItemClick(item)} isMyPost={true} onToggleResolve={handleToggleResolve} />
                        ))}
                    </div>
                ) : (
                    <p className="text-gray-500 text-center mt-4">{t('noPostsYet')}</p>
                )}
            </div>
            
            <Modal isOpen={isSettingsOpen} onClose={() => setSettingsOpen(false)} title={t('settings')}>
                <Settings />
            </Modal>
             <Modal isOpen={isDetailModalOpen} onClose={() => setDetailModalOpen(false)} title={t('details')}>
                {selectedItem && <ItemDetail item={selectedItem} />}
            </Modal>
        </div>
    );
};

// Settings Component
const Settings: React.FC = () => {
    const { t, language, setLanguage } = useLanguage();
    const { logout } = useAuth();
    const { showNotification } = useNotification();
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmNewPassword, setConfirmNewPassword] = useState('');
    const [feedback, setFeedback] = useState('');

    const handleChangePassword = (e: React.FormEvent) => {
        e.preventDefault();
        // Mock password change logic
        if (newPassword.length < 6) {
             showNotification(t('passwordTooShort'), 'error');
             return;
        }
        if (newPassword !== confirmNewPassword) {
            showNotification(t('passwordsDoNotMatch'), 'error');
            return;
        }
        showNotification(t('passwordChangedSuccess'));
        setCurrentPassword('');
        setNewPassword('');
        setConfirmNewPassword('');
    };

    return (
        <div className="space-y-6">
            <div>
                <h3 className="font-semibold text-lg mb-2">{t('changePassword')}</h3>
                <form onSubmit={handleChangePassword} className="space-y-2">
                    <input type="password" placeholder={t('currentPassword')} value={currentPassword} onChange={e => setCurrentPassword(e.target.value)} className="w-full p-2 border rounded" required/>
                    <input type="password" placeholder={t('newPassword')} value={newPassword} onChange={e => setNewPassword(e.target.value)} className="w-full p-2 border rounded" required/>
                    <input type="password" placeholder={t('confirmNewPassword')} value={confirmNewPassword} onChange={e => setConfirmNewPassword(e.target.value)} className="w-full p-2 border rounded" required/>
                    <button type="submit" className="w-full bg-blue-600 text-white py-2 rounded-md text-sm">{t('changePassword')}</button>
                </form>
            </div>
            <div>
                <h3 className="font-semibold text-lg mb-2">{t('language')}</h3>
                <div className="flex gap-2">
                    <button onClick={() => setLanguage('id')} className={`flex-1 py-2 rounded ${language === 'id' ? 'bg-blue-600 text-white' : 'bg-gray-200'}`}>Indonesia</button>
                    <button onClick={() => setLanguage('en')} className={`flex-1 py-2 rounded ${language === 'en' ? 'bg-blue-600 text-white' : 'bg-gray-200'}`}>English</button>
                </div>
            </div>
            <div>
                <h3 className="font-semibold text-lg mb-2">{t('feedback')}</h3>
                <textarea value={feedback} onChange={(e) => setFeedback(e.target.value)} className="w-full p-2 border rounded" rows={3} placeholder="Your feedback..."></textarea>
                 <a href={`mailto:tasyaharwani@gmail.com?subject=${t('feedbackSubject')}&body=${encodeURIComponent(feedback)}`} className="w-full block text-center bg-blue-600 text-white py-2 rounded-md text-sm mt-2">{t('send')}</a>
            </div>
             <button onClick={logout} className="w-full bg-red-500 text-white py-2 rounded-md hover:bg-red-600 transition">{t('logout')}</button>
        </div>
    );
};


// Bottom Navigation Component
const BottomNav: React.FC<{ activeTab: string, setActiveTab: (tab: 'lost' | 'found' | 'profile') => void }> = ({ activeTab, setActiveTab }) => {
    const { t } = useLanguage();
    const navItems = [
        { id: 'lost', label: t('lostItems'), icon: SearchMinusIcon },
        { id: 'found', label: t('foundItems'), icon: BoxIcon },
        { id: 'profile', label: t('profile'), icon: UserIcon },
    ];

    return (
        <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-7xl bg-slate-50 border-t border-gray-200 shadow-t-md">
            <div className="flex justify-around max-w-md mx-auto">
                {navItems.map(item => {
                    const isActive = activeTab === item.id;
                    return (
                        <button key={item.id} onClick={() => setActiveTab(item.id as 'lost' | 'found' | 'profile')} className={`flex flex-col items-center justify-center w-full pt-2 pb-1 ${isActive ? 'text-blue-600' : 'text-gray-500'}`}>
                            <item.icon className="w-6 h-6 mb-1" />
                            <span className="text-xs">{item.label}</span>
                             {isActive && <div className="h-1 w-8 bg-blue-600 rounded-full mt-1"></div>}
                        </button>
                    );
                })}
            </div>
        </div>
    );
};

export default MainPage;
