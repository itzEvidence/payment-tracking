
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { 
  Users, CreditCard, FileText, Settings, LayoutDashboard, 
  LogOut, UserPlus, CheckCircle, Clock, Download, Plus, Trash2, Edit, Search, Printer,
  Filter, FileSpreadsheet, File, Mail, Bell, ShieldCheck, X, FileDown, CheckSquare, Square,
  UserX, UserCheck, Eye, EyeOff, Radio, Globe, Shield, ChevronRight, Menu, MapPin, 
  Calendar as CalendarIcon, UserRoundCheck, UserRoundX, Save, Lock, Palette, Power, Upload, Image as ImageIcon, CheckCircle2,
  FileJson, Table, UserPlus2, AlertCircle, Info, Trash, Receipt as ReceiptIcon, UserCircle, Briefcase, Phone, Mail as MailIcon,
  TrendingUp, DownloadCloud, FileBarChart, PenTool, Key, PlusCircle
} from 'lucide-react';
import { StorageService } from './services/storage';
import { UserProfile, Payment, Role, UserStatus, SiteSettings, AttendanceRecord } from './types';
import { NAVIGATION, MONTHS, YEARS } from './constants';
import { Receipt } from './components/Receipt';
import jsPDF from 'jspdf';
import 'jspdf-autotable';

const Logo = ({ className = "w-10 h-10", type = 'SHIELD', color = '#1e40af', logoUrl }: { className?: string, type?: 'SHIELD' | 'RADIO', color?: string, logoUrl?: string }) => {
  if (logoUrl) {
    return (
      <div className={`relative overflow-hidden flex items-center justify-center rounded-xl shadow-lg bg-white border border-gray-100 ${className}`}>
        <img src={logoUrl} alt="Site Logo" className="w-full h-full object-contain p-1" />
      </div>
    );
  }
  return (
    <div style={{ backgroundColor: color }} className={`relative flex items-center justify-center rounded-xl shadow-lg ${className}`}>
      {type === 'RADIO' ? (
        <>
          <Radio className="text-white absolute animate-pulse opacity-50" size={24} />
          <Globe className="text-white relative z-10" size={20} />
        </>
      ) : (
        <Shield className="text-white relative z-10" size={20} />
      )}
    </div>
  );
};

const App: React.FC = () => {
  const [view, setView] = useState<'landing' | 'login' | 'register' | 'admin' | 'secretary' | 'user'>('landing');
  const [activeTab, setActiveTab] = useState('dashboard');
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>([]);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [authRole, setAuthRole] = useState<Role | null>(null);
  const [settings, setSettings] = useState<SiteSettings>(StorageService.getSettings());
  const [showPass, setShowPass] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const signatureInputRef = useRef<HTMLInputElement>(null);

  // Management State
  const [newParishName, setNewParishName] = useState('');

  // Global Notification Modal State
  const [notifyModal, setNotifyModal] = useState<{ show: boolean, type: 'success' | 'error' | 'info', title: string, message: string }>({
    show: false, type: 'info', title: '', message: ''
  });

  // Delete Confirmation Modal State
  const [confirmModal, setConfirmModal] = useState<{ show: boolean, title: string, message: string, onConfirm: () => void }>({
    show: false, title: '', message: '', onConfirm: () => {}
  });

  const showNotify = (type: 'success' | 'error' | 'info', title: string, message: string) => {
    setNotifyModal({ show: true, type, title, message });
  };

  const triggerConfirm = (title: string, message: string, onConfirm: () => void) => {
    setConfirmModal({ show: true, title, message, onConfirm });
  };

  const [reportFilter, setReportFilter] = useState({ month: '', year: '', search: '', customYear: '' });
  const [showCustomYearInput, setShowCustomYearInput] = useState(false);
  const [selectedPaymentIds, setSelectedPaymentIds] = useState<string[]>([]);
  const [paymentToPreview, setPaymentToPreview] = useState<{ payment: Payment; user: UserProfile | undefined } | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [userToEdit, setUserToEdit] = useState<UserProfile | null>(null);
  const [isAddUserModalOpen, setIsAddUserModalOpen] = useState(false);
  const [newUserForm, setNewUserForm] = useState({ fullName: '', email: '', phoneNumber: '', parish: '', password: '', assignedUserId: '' });
  const [tempSettings, setTempSettings] = useState<SiteSettings>(settings);
  
  // Attendance state
  const [attendanceView, setAttendanceView] = useState<'list' | 'take'>('list');
  const [newEvent, setNewEvent] = useState({ name: '', date: new Date().toISOString().split('T')[0], time: '10:00', location: 'Ihiala Media Hub' });
  const [currentAttendance, setCurrentAttendance] = useState<Record<string, 'PRESENT' | 'ABSENT'>>({});

  useEffect(() => {
    setUsers(StorageService.getUsers());
    setPayments(StorageService.getPayments());
    setAttendanceRecords(StorageService.getAttendance());
  }, []);

  useEffect(() => { StorageService.saveUsers(users); }, [users]);
  useEffect(() => { StorageService.savePayments(payments); }, [payments]);
  useEffect(() => { StorageService.saveAttendance(attendanceRecords); }, [attendanceRecords]);
  useEffect(() => { 
    StorageService.saveSettings(settings);
    setTempSettings(settings);
  }, [settings]);

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) return showNotify('error', 'File Too Large', 'Maximum logo size is 2MB.');
      const reader = new FileReader();
      reader.onloadend = () => setTempSettings(prev => ({ ...prev, logoUrl: reader.result as string }));
      reader.readAsDataURL(file);
    }
  };

  const handleSignatureUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 1 * 1024 * 1024) return showNotify('error', 'File Too Large', 'Maximum signature size is 1MB.');
      const reader = new FileReader();
      reader.onloadend = () => setTempSettings(prev => ({ ...prev, signatureUrl: reader.result as string }));
      reader.readAsDataURL(file);
    }
  };

  const startTakeAttendance = () => {
    setNewEvent({ name: '', date: new Date().toISOString().split('T')[0], time: '10:00', location: 'Ihiala Media Hub' });
    const initial: Record<string, 'PRESENT' | 'ABSENT'> = {};
    users.filter(u => u.status === 'APPROVED').forEach(u => initial[u.id] = 'ABSENT');
    setCurrentAttendance(initial);
    setAttendanceView('take');
  };

  const markAllPresent = () => {
    const updated: Record<string, 'PRESENT' | 'ABSENT'> = {};
    users.filter(u => u.status === 'APPROVED').forEach(u => updated[u.id] = 'PRESENT');
    setCurrentAttendance(updated);
    showNotify('success', 'Attendance Updated', 'All members marked as present.');
  };

  const saveAttendance = () => {
    if (!newEvent.name) return showNotify('error', 'Missing Information', 'Please enter an event name.');
    const record: AttendanceRecord = {
      id: 'ATT-' + Math.random().toString(36).substr(2, 6).toUpperCase(),
      eventName: newEvent.name,
      date: newEvent.date,
      time: newEvent.time,
      location: newEvent.location,
      entries: users.filter(u => u.status === 'APPROVED').map(u => ({
        userId: u.assignedUserId,
        fullName: u.fullName,
        status: currentAttendance[u.id] || 'ABSENT'
      })),
      createdAt: new Date().toISOString()
    };
    setAttendanceRecords([record, ...attendanceRecords]);
    setAttendanceView('list');
    showNotify('success', 'Record Saved', 'Attendance session has been archived.');
  };

  const downloadAttendancePDF = () => {
    if (!newEvent.name) {
      showNotify('error', 'Missing Event Name', 'Please provide an event name before downloading the PDF.');
      return;
    }
    const doc = new jsPDF();
    doc.setFontSize(20);
    doc.setTextColor(30, 64, 175);
    doc.text(`${settings.siteName} - ATTENDANCE REPORT`, 14, 20);
    
    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text(`Event: ${newEvent.name}`, 14, 32);
    doc.text(`Venue: ${newEvent.location}`, 14, 38);
    doc.text(`Date: ${newEvent.date}`, 14, 44);
    doc.text(`Time: ${newEvent.time}`, 14, 50);

    const tableData = users.filter(u => u.status === 'APPROVED').map((u, index) => [
      index + 1,
      u.fullName,
      u.assignedUserId,
      currentAttendance[u.id] || 'ABSENT'
    ]);

    (doc as any).autoTable({
      head: [['#', 'Full Name', 'Member ID', 'Status']],
      body: tableData,
      startY: 60,
      headStyles: { fillStyle: [30, 64, 175] },
      styles: { fontSize: 9 }
    });

    doc.save(`${newEvent.name.replace(/\s+/g, '_')}_Attendance.pdf`);
    showNotify('success', 'PDF Ready', 'The current attendance list has been exported.');
  };

  const [loginForm, setLoginForm] = useState({ username: '', password: '' });
  const [registerForm, setRegisterForm] = useState({ fullName: '', email: '', phoneNumber: '', parish: '', password: '' });
  const [paymentForm, setPaymentForm] = useState<Partial<Payment>>({
    amount: 0,
    date: new Date().toISOString().split('T')[0],
    method: 'CASH',
    month: MONTHS[new Date().getMonth()],
    year: new Date().getFullYear().toString()
  });

  // Fixed missing state for payment purpose
  const [selectedPurpose, setSelectedPurpose] = useState('Monthly Dues');
  const [customPurpose, setCustomPurpose] = useState('');

  const [searchTerm, setSearchTerm] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const { username, password } = loginForm;
    if (username === 'admin' && password === settings.adminPass) {
      setAuthRole('ADMIN'); setView('admin'); setActiveTab('dashboard'); setCurrentUser({ fullName: 'Administrator' });
      showNotify('success', 'Login Successful', 'Welcome back, Administrator.');
      return;
    } 
    if (username === 'Secretary' && password === settings.secPass) {
      setAuthRole('SECRETARY'); setView('secretary'); setActiveTab('dashboard'); setCurrentUser({ fullName: 'Secretary' });
      showNotify('success', 'Login Successful', 'Welcome back, Secretary.');
      return;
    } 
    // For members: STRICTLY only allow login with User ID (assignedUserId)
    const user = users.find(u => u.assignedUserId === username && u.password === password);
    if (user) {
      if (user.status === 'PENDING') {
        showNotify('error', 'Access Denied', 'Your account is pending approval and ID assignment by Admin.');
        return;
      }
      setAuthRole('USER'); setCurrentUser(user); setView('user'); setActiveTab('portal');
      showNotify('success', 'Login Successful', `Welcome, ${user.fullName}.`);
    } else {
      showNotify('error', 'Invalid Credentials', 'The User ID or Password you entered is incorrect.');
    }
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings.registrationEnabled) return showNotify('error', 'Registration Disabled', 'Public registration is currently closed.');
    if (users.find(u => u.email === registerForm.email)) {
      showNotify('error', 'Account Exists', 'A member with this email is already registered.');
      return;
    }
    const newUser: UserProfile = {
      id: Math.random().toString(36).substr(2, 9),
      ...registerForm,
      assignedUserId: 'PENDING-ID',
      status: 'PENDING',
      createdAt: new Date().toISOString(),
    };
    setUsers([...users, newUser]);
    showNotify('success', 'Registration Complete', 'Your application is submitted. Admin will assign your official User ID shortly.');
    setView('login');
  };

  const handleAdminCreateUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (authRole !== 'ADMIN') return;
    
    // Construct User ID from digits if provided
    const fullAssignedId = newUserForm.assignedUserId ? `WCCRM-USER-ID-${newUserForm.assignedUserId}` : 'PENDING-ID';
    
    const newUser: UserProfile = {
      id: Math.random().toString(36).substr(2, 9),
      fullName: newUserForm.fullName,
      email: newUserForm.email,
      phoneNumber: newUserForm.phoneNumber,
      parish: newUserForm.parish,
      password: newUserForm.password,
      assignedUserId: fullAssignedId,
      status: newUserForm.assignedUserId ? 'APPROVED' : 'PENDING',
      createdAt: new Date().toISOString(),
    };
    setUsers([...users, newUser]);
    setIsAddUserModalOpen(false);
    setNewUserForm({ fullName: '', email: '', phoneNumber: '', parish: '', password: '', assignedUserId: '' });
    showNotify('success', 'User Created', 'New member profile has been added to the system.');
  };

  const logout = () => { 
    setView('landing'); setAuthRole(null); setCurrentUser(null); setLoginForm({ username: '', password: '' }); setIsMobileMenuOpen(false);
    showNotify('info', 'Logged Out', 'You have been securely signed out.');
  };

  const assignUserId = (id: string, fourDigits: string) => {
    if (fourDigits.length !== 4) {
      showNotify('error', 'Invalid Input', 'Please enter exactly 4 digits.');
      return;
    }
    const newAssignedId = `WCCRM-USER-ID-${fourDigits}`;
    setUsers(users.map(u => u.id === id ? { ...u, assignedUserId: newAssignedId, status: 'APPROVED' } : u));
    showNotify('success', 'ID Assigned', `User ID set to: ${newAssignedId}`);
  };

  const addPayment = (e: React.FormEvent) => {
    e.preventDefault();
    const finalDescription = selectedPurpose === 'CUSTOM' ? customPurpose : selectedPurpose;
    if (!paymentForm.userId || !paymentForm.amount || !finalDescription) {
      showNotify('error', 'Validation Error', 'Please complete all required payment fields.');
      return;
    }
    const selectedUser = users.find(u => u.assignedUserId === paymentForm.userId);
    const newPayment: Payment = {
      id: 'PAY-' + Math.random().toString(36).substr(2, 6).toUpperCase(),
      userId: paymentForm.userId,
      payerName: selectedUser?.fullName || 'Unknown',
      amount: paymentForm.amount,
      date: paymentForm.date || new Date().toISOString().split('T')[0],
      method: (paymentForm.method as any) || 'CASH',
      description: finalDescription,
      month: paymentForm.month || MONTHS[new Date().getMonth()],
      year: paymentForm.year || new Date().getFullYear().toString(),
      uploadedBy: currentUser?.fullName || 'System'
    };
    setPayments([newPayment, ...payments]);
    setPaymentForm({ amount: 0, date: new Date().toISOString().split('T')[0], method: 'CASH', month: MONTHS[new Date().getMonth()], year: new Date().getFullYear().toString() });
    setSelectedPurpose('Monthly Dues');
    setCustomPurpose('');
    showNotify('success', 'Payment Uploaded', `Transaction for ${newPayment.payerName} has been recorded.`);
  };

  const deleteSelectedPayments = () => {
    if (selectedPaymentIds.length === 0) return;
    triggerConfirm(
      'Delete Payments', 
      `Are you sure you want to permanently remove ${selectedPaymentIds.length} payment record(s)? This action cannot be undone.`,
      () => {
        setPayments(payments.filter(p => !selectedPaymentIds.includes(p.id)));
        setSelectedPaymentIds([]);
        showNotify('success', 'Batch Delete Complete', 'Selected records have been removed.');
      }
    );
  };

  const togglePaymentSelection = (id: string) => {
    setSelectedPaymentIds(prev => prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]);
  };

  const toggleAllPaymentsSelection = () => {
    if (selectedPaymentIds.length === filteredPayments.length) {
      setSelectedPaymentIds([]);
    } else {
      setSelectedPaymentIds(filteredPayments.map(p => p.id));
    }
  };

  const exportPaymentsCSV = () => {
    const headers = ['ID', 'User ID', 'Payer Name', 'Amount', 'Date', 'Method', 'Description', 'Month', 'Year'];
    const rows = filteredPayments.map(p => [p.id, p.userId, p.payerName, p.amount, p.date, p.method, p.description, p.month, p.year]);
    const csvContent = "data:text/csv;charset=utf-8," + [headers, ...rows].map(e => e.join(",")).join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `ihiala_payments_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    showNotify('success', 'Export Ready', 'CSV file download started.');
  };

  const exportPaymentsPDF = () => {
    const doc = new jsPDF();
    doc.text(`${settings.siteName} - Financial Report`, 14, 15);
    (doc as any).autoTable({
      head: [['ID', 'Payer', 'Amount', 'Date', 'Method', 'Period']],
      body: filteredPayments.map(p => [p.id, p.payerName, `₦${p.amount.toLocaleString()}`, p.date, p.method, `${p.month} ${p.year}`]),
      startY: 20,
    });
    doc.save(`ihiala_report_${new Date().toISOString().split('T')[0]}.pdf`);
    showNotify('success', 'Export Ready', 'PDF report generated successfully.');
  };

  const exportUsersCSV = () => {
    const headers = ['System ID', 'Assigned ID', 'Full Name', 'Email', 'Phone', 'Parish', 'Status', 'Created At'];
    const rows = users.map(u => [u.id, u.assignedUserId, u.fullName, u.email, u.phoneNumber, u.parish, u.status, u.createdAt]);
    const csvContent = "data:text/csv;charset=utf-8," + [headers, ...rows].map(e => e.join(",")).join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `ihiala_members_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    showNotify('success', 'Export Ready', 'Member directory exported.');
  };

  const downloadUserStatement = () => {
    if (!currentUser) return;
    const myPayments = payments.filter(p => p.userId === currentUser.assignedUserId);
    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.setTextColor(30, 64, 175);
    doc.text(`${settings.siteName} - PAYMENT STATEMENT`, 14, 20);
    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text(`Member Name: ${currentUser.fullName}`, 14, 30);
    doc.text(`Member ID: ${currentUser.assignedUserId}`, 14, 35);
    doc.text(`Parish: ${currentUser.parish}`, 14, 40);
    doc.text(`Generated on: ${new Date().toLocaleString()}`, 14, 45);
    const total = myPayments.reduce((sum, p) => sum + p.amount, 0);
    doc.setFontSize(12);
    doc.setTextColor(0);
    doc.text(`Total Contributions: ₦${total.toLocaleString()}`, 14, 55);
    (doc as any).autoTable({
      head: [['Date', 'Description', 'Period', 'Amount (₦)']],
      body: myPayments.map(p => [p.date, p.description, `${p.month} ${p.year}`, p.amount.toLocaleString()]),
      startY: 65,
      headStyles: { fillStyle: [30, 64, 175] }
    });
    doc.save(`${currentUser.fullName.replace(/\s+/g, '_')}_Statement.pdf`);
    showNotify('success', 'Statement Ready', 'Your full payment statement has been generated.');
  };

  const filteredPayments = useMemo(() => {
    return payments.filter(p => {
      const matchesSearch = p.payerName.toLowerCase().includes((searchTerm || reportFilter.search).toLowerCase());
      const matchesMonth = reportFilter.month ? p.month === reportFilter.month : true;
      const targetYear = showCustomYearInput ? reportFilter.customYear : reportFilter.year;
      const matchesYear = targetYear ? p.year === targetYear : true;
      return matchesSearch && matchesMonth && matchesYear;
    });
  }, [payments, searchTerm, reportFilter, showCustomYearInput]);

  const stats = useMemo(() => {
    const totalCollected = payments.reduce((sum, p) => sum + p.amount, 0);
    const pendingUsers = users.filter(u => u.status === 'PENDING').length;
    const approvedUsers = users.filter(u => u.status === 'APPROVED').length;
    return { totalCollected, pendingUsers, approvedUsers };
  }, [users, payments]);

  const userStats = useMemo(() => {
    if (!currentUser || authRole !== 'USER') return { total: 0, count: 0, last: null, monthlyAvg: 0 };
    const myPayments = payments.filter(p => p.userId === currentUser.assignedUserId);
    const total = myPayments.reduce((sum, p) => sum + p.amount, 0);
    return {
      total,
      count: myPayments.length,
      last: myPayments[0] || null,
      monthlyAvg: myPayments.length > 0 ? total / myPayments.length : 0
    };
  }, [payments, currentUser, authRole]);

  const Sidebar = () => (
    <>
      <div 
        className={`fixed inset-0 bg-black/50 z-40 lg:hidden backdrop-blur-sm transition-opacity duration-300 ${isMobileMenuOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={() => setIsMobileMenuOpen(false)}
      />
      
      <div className={`
        fixed inset-y-0 left-0 z-50 w-64 bg-blue-900 text-white flex flex-col h-screen 
        transition-transform duration-300 transform no-print
        ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        <div className="p-6 border-b border-blue-800 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Logo type={settings.logoType} color={settings.brandColor} logoUrl={settings.logoUrl} className="w-8 h-8" />
            <div>
              <h1 className="text-xs font-black tracking-tight uppercase truncate w-32">{settings.siteName}</h1>
              <p className="text-[10px] text-blue-300 uppercase tracking-widest font-medium">Portal Access</p>
            </div>
          </div>
          <button onClick={() => setIsMobileMenuOpen(false)} className="lg:hidden p-2 hover:bg-blue-800 rounded-lg">
            <X size={20} />
          </button>
        </div>
        <nav className="flex-1 p-4 space-y-2 overflow-y-auto custom-scrollbar">
          {NAVIGATION[authRole || 'USER'].map(item => (
            <button 
              key={item.value} 
              onClick={() => {
                setActiveTab(item.value);
                setIsMobileMenuOpen(false);
              }} 
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${activeTab === item.value ? 'bg-blue-700 text-white' : 'text-blue-100 hover:bg-blue-800'}`}
            >
              {item.icon} <span className="font-medium">{item.label}</span>
            </button>
          ))}
        </nav>
        <div className="p-4 border-t border-blue-800">
          <button onClick={logout} className="w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-red-300 hover:bg-red-900/30 transition-colors">
            <LogOut size={20} /> <span className="font-medium">Sign Out</span>
          </button>
        </div>
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Global Modals */}
      {confirmModal.show && (
        <div className="fixed inset-0 z-[250] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-sm rounded-[2.5rem] shadow-2xl p-10 text-center animate-in zoom-in duration-200">
            <div className="w-20 h-20 rounded-full mx-auto mb-6 flex items-center justify-center bg-red-100 text-red-600"><Trash size={36} /></div>
            <h3 className="text-2xl font-black text-gray-900 mb-2">{confirmModal.title}</h3>
            <p className="text-gray-500 mb-10 leading-relaxed text-sm">{confirmModal.message}</p>
            <div className="flex flex-col gap-3">
              <button onClick={() => { confirmModal.onConfirm(); setConfirmModal(prev => ({ ...prev, show: false })); }} className="w-full py-4 bg-red-600 text-white rounded-2xl font-black uppercase tracking-widest shadow-xl">Confirm</button>
              <button onClick={() => setConfirmModal(prev => ({ ...prev, show: false }))} className="w-full py-4 bg-gray-100 text-gray-500 rounded-2xl font-black uppercase tracking-widest">Cancel</button>
            </div>
          </div>
        </div>
      )}

      {notifyModal.show && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white w-full max-w-sm rounded-[2rem] shadow-2xl p-8 text-center animate-in zoom-in duration-200">
            <div className={`w-20 h-20 rounded-full mx-auto mb-6 flex items-center justify-center ${notifyModal.type === 'success' ? 'bg-green-100 text-green-600' : notifyModal.type === 'error' ? 'bg-red-100 text-red-600' : 'bg-blue-100 text-blue-600'}`}>
              {notifyModal.type === 'success' ? <CheckCircle size={40} /> : notifyModal.type === 'error' ? <AlertCircle size={40} /> : <Info size={40} />}
            </div>
            <h3 className="text-2xl font-black text-gray-900 mb-2">{notifyModal.title}</h3>
            <p className="text-gray-500 mb-8">{notifyModal.message}</p>
            <button onClick={() => setNotifyModal(prev => ({ ...prev, show: false }))} className={`w-full py-4 rounded-2xl font-black uppercase tracking-widest text-white shadow-lg ${notifyModal.type === 'success' ? 'bg-green-600' : notifyModal.type === 'error' ? 'bg-red-600' : 'bg-blue-600'}`}>Continue</button>
          </div>
        </div>
      )}

      {isAddUserModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white w-full max-w-lg rounded-[2rem] shadow-2xl p-8 overflow-y-auto max-h-[90vh]">
             <div className="flex justify-between items-center mb-8">
                <h3 className="text-2xl font-black text-blue-900 uppercase">New Member</h3>
                <button onClick={() => setIsAddUserModalOpen(false)} className="p-2 bg-gray-100 rounded-full"><X size={20}/></button>
             </div>
             <form onSubmit={handleAdminCreateUser} className="space-y-4">
                <div className="space-y-1"><label className="text-[10px] font-black text-gray-400 uppercase ml-2">Full Name</label><input required className="w-full p-4 rounded-2xl bg-gray-50 border-none font-bold outline-none focus:ring-2 focus:ring-blue-100" value={newUserForm.fullName} onChange={e => setNewUserForm({...newUserForm, fullName: e.target.value})} placeholder="e.g. Samuel Eze" /></div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1"><label className="text-[10px] font-black text-gray-400 uppercase ml-2">Email</label><input required type="email" className="w-full p-4 rounded-2xl bg-gray-50 border-none font-bold outline-none focus:ring-2 focus:ring-blue-100" value={newUserForm.email} onChange={e => setNewUserForm({...newUserForm, email: e.target.value})} placeholder="Email" /></div>
                  <div className="space-y-1"><label className="text-[10px] font-black text-gray-400 uppercase ml-2">Phone</label><input required className="w-full p-4 rounded-2xl bg-gray-50 border-none font-bold outline-none focus:ring-2 focus:ring-blue-100" value={newUserForm.phoneNumber} onChange={e => setNewUserForm({...newUserForm, phoneNumber: e.target.value})} placeholder="Phone" /></div>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-gray-400 uppercase ml-2">Parish</label>
                  <select required className="w-full p-4 rounded-2xl bg-gray-50 border-none font-bold outline-none focus:ring-2 focus:ring-blue-100" value={newUserForm.parish} onChange={e => setNewUserForm({...newUserForm, parish: e.target.value})}>
                    <option value="">Select Parish...</option>
                    {settings.parishes.map(p => <option key={p} value={p}>{p}</option>)}
                  </select>
                </div>
                <div className="space-y-1">
                    <label className="text-[10px] font-black text-gray-400 uppercase ml-2">Password</label>
                    <div className="relative">
                      <input type={showPass ? "text" : "password"} required className="w-full p-4 rounded-2xl bg-gray-50 border-none font-bold outline-none focus:ring-2 focus:ring-blue-100" value={newUserForm.password} onChange={e => setNewUserForm({...newUserForm, password: e.target.value})} placeholder="Set Password" />
                      <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400">{showPass ? <EyeOff size={20} /> : <Eye size={20} />}</button>
                    </div>
                </div>
                <div className="space-y-1 pt-4 border-t border-gray-100">
                  <label className="text-[10px] font-black text-blue-700 uppercase ml-2">Official ID</label>
                  <div className="flex items-center p-4 rounded-2xl bg-blue-50 border-none font-mono font-bold text-blue-900">
                    <span className="text-blue-400 opacity-50">WCCRM-USER-ID-</span>
                    <input 
                      maxLength={4}
                      className="bg-transparent border-none outline-none w-full ml-1"
                      value={newUserForm.assignedUserId}
                      onChange={e => setNewUserForm({...newUserForm, assignedUserId: e.target.value})}
                      placeholder="****"
                    />
                  </div>
                </div>
                <button className="w-full bg-blue-900 text-white p-5 rounded-2xl font-black uppercase tracking-widest shadow-xl mt-4">Create Member</button>
             </form>
          </div>
        </div>
      )}

      {isEditModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white w-full max-w-lg rounded-[2rem] shadow-2xl p-10">
             <div className="flex justify-between items-center mb-8">
                <h3 className="text-2xl font-black text-gray-900 uppercase">Update Profile</h3>
                <button onClick={() => setIsEditModalOpen(false)} className="p-2 bg-gray-100 rounded-full"><X size={20}/></button>
             </div>
             <form onSubmit={(e) => { e.preventDefault(); setUsers(users.map(u => u.id === userToEdit?.id ? userToEdit : u)); setIsEditModalOpen(false); showNotify('success', 'Profile Saved', 'User data updated.'); }} className="space-y-6">
                <div className="space-y-1"><label className="text-[10px] font-black text-gray-400 uppercase ml-2">Full Name</label><input className="w-full p-4 rounded-2xl bg-gray-50 border-none font-bold outline-none focus:ring-2 focus:ring-blue-100" value={userToEdit?.fullName} onChange={e => setUserToEdit({...userToEdit!, fullName: e.target.value})} /></div>
                <div className="space-y-1"><label className="text-[10px] font-black text-gray-400 uppercase ml-2">Email</label><input className="w-full p-4 rounded-2xl bg-gray-50 border-none font-bold outline-none focus:ring-2 focus:ring-blue-100" value={userToEdit?.email} onChange={e => setUserToEdit({...userToEdit!, email: e.target.value})} /></div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-gray-400 uppercase ml-2">Parish</label>
                  <select className="w-full p-4 rounded-2xl bg-gray-50 border-none font-bold outline-none focus:ring-2 focus:ring-blue-100" value={userToEdit?.parish} onChange={e => setUserToEdit({...userToEdit!, parish: e.target.value})}>
                    <option value="">Select Parish...</option>
                    {settings.parishes.map(p => <option key={p} value={p}>{p}</option>)}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-blue-700 uppercase ml-2">Login Password</label>
                  <input className="w-full p-4 rounded-2xl bg-blue-50 border-none font-bold outline-none focus:ring-2 focus:ring-blue-100" value={userToEdit?.password} onChange={e => setUserToEdit({...userToEdit!, password: e.target.value})} placeholder="Set Password" />
                </div>
                <button className="w-full bg-blue-900 text-white p-5 rounded-2xl font-black uppercase tracking-widest shadow-xl">Update</button>
             </form>
          </div>
        </div>
      )}

      {paymentToPreview && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-md">
          <div className="bg-white w-full max-w-4xl rounded-3xl shadow-2xl overflow-hidden flex flex-col h-[90vh]">
            <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
               <h3 className="text-xl font-bold uppercase tracking-widest text-xs">Receipt Viewer</h3>
               <div className="flex items-center space-x-2">
                 <button onClick={() => window.print()} className="p-3 bg-blue-700 text-white rounded-xl"><Printer size={18} /></button>
                 <button onClick={() => setPaymentToPreview(null)} className="p-3 bg-gray-100 rounded-xl"><X size={18} /></button>
               </div>
            </div>
            <div className="flex-1 overflow-y-auto p-12 bg-gray-100/50 receipt-container custom-scrollbar">
              <Receipt payment={paymentToPreview.payment} user={paymentToPreview.user} signatureUrl={settings.signatureUrl} />
            </div>
          </div>
        </div>
      )}

      {view === 'landing' ? (
        <div className="min-h-screen bg-white w-full overflow-x-hidden">
          <nav className="fixed top-0 w-full z-50 bg-white/80 backdrop-blur-md border-b border-gray-100">
            <div className="max-w-7xl mx-auto px-6 h-20 flex justify-between items-center">
              <div className="flex items-center space-x-3"><Logo type={settings.logoType} color={settings.brandColor} logoUrl={settings.logoUrl} /><span className="text-xl font-black text-blue-900 tracking-tighter uppercase">{settings.siteName}</span></div>
              <div className="flex space-x-4">
                <button onClick={() => setView('login')} className="px-6 py-2.5 rounded-xl font-bold text-blue-900 hover:bg-gray-50">Portal Login</button>
                {settings.registrationEnabled && <button onClick={() => setView('register')} className="px-6 py-2.5 bg-blue-700 text-white rounded-xl font-bold">Sign Up</button>}
              </div>
            </div>
          </nav>
          <section className="pt-40 pb-20 px-6 text-center">
            <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-6">
               <h1 className="text-5xl md:text-8xl font-black text-blue-900 leading-[1] tracking-tight">{settings.siteName.split(' ')[0]} <br /><span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-700 to-blue-500">{settings.siteName.split(' ').slice(1).join(' ') || 'Portal'}</span></h1>
               <p className="text-base md:text-lg text-gray-500 max-w-2xl mx-auto leading-relaxed">Integrated Administrative and Financial Payment Portal for Members of Ihiala Media Hub.</p>
               <button onClick={() => setView('login')} className="px-10 py-5 bg-blue-700 text-white rounded-[2rem] font-black text-lg shadow-2xl hover:scale-105 active:scale-95 transition-all">Launch Dashboard</button>
            </div>
          </section>
        </div>
      ) : (view === 'login' || view === 'register') ? (
        <div className="flex-1 flex items-center justify-center p-4 bg-blue-900 relative">
          <div className="bg-white w-full max-w-md p-6 sm:p-10 rounded-[2.5rem] shadow-2xl relative animate-in zoom-in duration-300">
            <button onClick={() => { setView('landing'); setShowPass(false); }} className="absolute -top-12 left-0 text-white font-bold flex items-center space-x-2 opacity-80 hover:opacity-100"><X size={20} /> <span>Return</span></button>
            <div className="text-center mb-10"><Logo type={settings.logoType} color={settings.brandColor} logoUrl={settings.logoUrl} className="w-16 h-16 mx-auto mb-4" /><h1 className="text-2xl font-black text-blue-900 tracking-tighter uppercase">{settings.siteName}</h1></div>
            {view === 'login' ? (
              <form onSubmit={handleLogin} className="space-y-6">
                <input required className="w-full px-5 py-4 rounded-2xl bg-gray-50 border-none font-bold outline-none focus:ring-2 focus:ring-blue-100" placeholder="User ID" value={loginForm.username} onChange={e => setLoginForm({ ...loginForm, username: e.target.value })} />
                <div className="relative">
                  <input type={showPass ? "text" : "password"} required className="w-full px-5 py-4 rounded-2xl bg-gray-50 border-none font-bold outline-none focus:ring-2 focus:ring-blue-100" placeholder="Password" value={loginForm.password} onChange={e => setLoginForm({ ...loginForm, password: e.target.value })} />
                  <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-blue-600 transition-colors">{showPass ? <EyeOff size={20} /> : <Eye size={20} />}</button>
                </div>
                <button type="submit" className="w-full bg-blue-700 text-white font-black py-5 rounded-2xl shadow-xl active:scale-95 transition-all">Sign In</button>
                <p className="text-center text-sm text-gray-400">New member? <button type="button" onClick={() => setView('register')} className="text-blue-700 font-bold underline">Create Account</button></p>
              </form>
            ) : (
              <form onSubmit={handleRegister} className="space-y-4">
                <input required className="w-full px-5 py-4 rounded-2xl bg-gray-50 border-none font-bold outline-none" placeholder="Full Name" value={registerForm.fullName} onChange={e => setRegisterForm({...registerForm, fullName: e.target.value})} />
                <input required type="email" className="w-full px-5 py-4 rounded-2xl bg-gray-50 border-none font-bold outline-none" placeholder="Email" value={registerForm.email} onChange={e => setRegisterForm({...registerForm, email: e.target.value})} />
                <input required className="w-full px-5 py-4 rounded-2xl bg-gray-50 border-none font-bold outline-none" placeholder="Phone" value={registerForm.phoneNumber} onChange={e => setRegisterForm({...registerForm, phoneNumber: e.target.value})} />
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-gray-400 uppercase ml-2">Home Parish</label>
                  <select required className="w-full px-5 py-4 rounded-2xl bg-gray-50 border-none font-bold outline-none" value={registerForm.parish} onChange={e => setRegisterForm({...registerForm, parish: e.target.value})}>
                    <option value="">Select Parish...</option>
                    {settings.parishes.map(p => <option key={p} value={p}>{p}</option>)}
                  </select>
                </div>
                <div className="relative">
                  <input type={showPass ? "text" : "password"} required className="w-full px-5 py-4 rounded-2xl bg-gray-50 border-none font-bold outline-none" placeholder="Set Password" value={registerForm.password} onChange={e => setRegisterForm({...registerForm, password: e.target.value})} />
                  <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400">{showPass ? <EyeOff size={20} /> : <Eye size={20} />}</button>
                </div>
                <button type="submit" className="w-full bg-blue-700 text-white font-black py-5 rounded-2xl shadow-xl active:scale-95 transition-all">Register Member</button>
              </form>
            )}
          </div>
        </div>
      ) : (
        <>
          <Sidebar />
          <main className="flex-1 lg:ml-64 p-4 md:p-8 overflow-y-auto h-screen custom-scrollbar relative">
            {/* Mobile Header Toggle */}
            <div className="lg:hidden flex items-center justify-between mb-6 bg-white p-4 rounded-2xl shadow-sm border border-gray-100 no-print">
              <div className="flex items-center space-x-2"><Logo type={settings.logoType} color={settings.brandColor} logoUrl={settings.logoUrl} className="w-8 h-8" /><span className="text-xs font-black uppercase text-blue-900 truncate max-w-[150px]">{settings.siteName}</span></div>
              <button onClick={() => setIsMobileMenuOpen(true)} className="p-2 bg-blue-50 text-blue-700 rounded-xl"><Menu size={24} /></button>
            </div>

            {/* Common Dashboard (Admin/Secretary) */}
            {activeTab === 'dashboard' && authRole !== 'USER' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 animate-in fade-in duration-300">
                <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-gray-100">
                  <p className="text-gray-400 text-[10px] font-black uppercase mb-2">Total Collections</p>
                  <h3 className="text-3xl font-black text-blue-900">₦{stats.totalCollected.toLocaleString()}</h3>
                </div>
                <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-gray-100">
                  <p className="text-gray-400 text-[10px] font-black uppercase mb-2">Members</p>
                  <h3 className="text-3xl font-black text-green-600">{stats.approvedUsers} Approved</h3>
                </div>
                <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-gray-100">
                  <p className="text-orange-400 text-[10px] font-black uppercase mb-2">Registration Queue</p>
                  <h3 className="text-3xl font-black text-orange-600">{stats.pendingUsers} Pending</h3>
                </div>
              </div>
            )}

            {/* Portal Tab (User) */}
            {activeTab === 'portal' && authRole === 'USER' && (
              <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-300">
                 <div className="bg-blue-900 rounded-[2rem] md:rounded-[3rem] p-8 md:p-12 text-white relative overflow-hidden shadow-2xl">
                    <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-end">
                      <div>
                        <h3 className="text-3xl md:text-5xl font-black tracking-tighter">{currentUser.fullName}</h3>
                        <p className="text-blue-300 mt-2 font-mono text-sm">{currentUser.assignedUserId}</p>
                        <div className="mt-8">
                          <p className="text-[10px] font-black uppercase opacity-60">My Contribution History</p>
                          <h4 className="text-3xl md:text-4xl font-black">₦{userStats.total.toLocaleString()}</h4>
                        </div>
                      </div>
                      <button onClick={downloadUserStatement} className="mt-8 md:mt-0 px-6 py-3 bg-white/10 rounded-2xl flex items-center gap-2 border border-white/10 hover:bg-white/20 transition-all font-black uppercase text-xs">
                        <FileBarChart size={16} /> <span>Get Statement</span>
                      </button>
                    </div>
                    <div className="absolute -right-20 -bottom-20 w-80 h-80 bg-blue-800 rounded-full opacity-50 blur-3xl"></div>
                 </div>
                 <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div className="bg-white p-8 rounded-[2rem] shadow-sm border border-gray-100">
                      <p className="text-xs font-black text-gray-400 uppercase mb-1">Last Payment</p>
                      <h5 className="text-xl font-black text-blue-900">{userStats.last ? `${userStats.last.month} ${userStats.last.year}` : 'None Recorded'}</h5>
                    </div>
                    <div className="bg-white p-8 rounded-[2rem] shadow-sm border border-gray-100">
                      <p className="text-xs font-black text-gray-400 uppercase mb-1">Average Monthly</p>
                      <h5 className="text-xl font-black text-blue-900">₦{Math.round(userStats.monthlyAvg).toLocaleString()}</h5>
                    </div>
                 </div>
              </div>
            )}

            {/* My Payments Tab (User) */}
            {activeTab === 'my-payments' && authRole === 'USER' && (
                <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-300">
                    <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
                        <h3 className="text-2xl font-black text-blue-900 uppercase">Financial Archive</h3>
                        <div className="relative w-full sm:w-64"><Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={16} /><input className="w-full pl-10 pr-4 py-3 bg-white border border-gray-100 rounded-2xl text-xs outline-none shadow-sm" placeholder="Filter descriptions..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} /></div>
                    </div>
                    <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm overflow-hidden">
                        <div className="overflow-x-auto">
                          <table className="w-full text-left min-w-[500px]">
                              <thead className="bg-gray-50/50"><tr><th className="px-8 py-6 text-xs font-black text-gray-400 uppercase">Payment Description</th><th className="px-8 py-6 text-xs font-black text-gray-400 uppercase">Amount</th><th className="px-8 py-6 text-xs font-black text-gray-400 uppercase text-right">Action</th></tr></thead>
                              <tbody className="divide-y divide-gray-100">
                                  {payments.filter(p => p.userId === currentUser.assignedUserId && p.description.toLowerCase().includes(searchTerm.toLowerCase())).map(p => (
                                      <tr key={p.id} className="hover:bg-gray-50/50 transition-colors">
                                          <td className="px-8 py-6"><p className="font-bold text-gray-900">{p.description}</p><p className="text-[10px] font-black uppercase text-blue-600">{p.month} {p.year} • {p.date}</p></td>
                                          <td className="px-8 py-6 font-black text-blue-900">₦{p.amount.toLocaleString()}</td>
                                          <td className="px-8 py-6 text-right"><button onClick={() => setPaymentToPreview({ payment: p, user: currentUser })} className="p-3 bg-blue-50 text-blue-700 rounded-xl hover:bg-blue-100 transition-all active:scale-95"><DownloadCloud size={18} /></button></td>
                                      </tr>
                                  ))}
                              </tbody>
                          </table>
                        </div>
                    </div>
                </div>
            )}

            {/* Admin/Secretary Payments Tab */}
            {activeTab === 'payments' && authRole !== 'USER' && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-in fade-in duration-300">
                <div className="lg:col-span-1">
                  <div className="bg-white p-6 md:p-8 rounded-[2rem] border border-gray-100 shadow-sm sticky top-8">
                     <h4 className="font-black text-blue-900 uppercase text-xl mb-8">Record Payment</h4>
                     <form onSubmit={addPayment} className="space-y-6">
                        <div className="space-y-1"><label className="text-[10px] font-black uppercase text-gray-400 ml-2">Member</label><select required className="w-full p-4 rounded-2xl bg-gray-50 border-none font-bold outline-none" value={paymentForm.userId} onChange={e => setPaymentForm({...paymentForm, userId: e.target.value})}><option value="">Choose Payer...</option>{users.filter(u => u.status === 'APPROVED').map(u => <option key={u.id} value={u.assignedUserId}>{u.fullName}</option>)}</select></div>
                        <div className="space-y-1"><label className="text-[10px] font-black uppercase text-gray-400 ml-2">Amount (₦)</label><input type="number" required placeholder="0.00" className="w-full p-4 rounded-2xl bg-gray-50 border-none font-bold outline-none" value={paymentForm.amount || ''} onChange={e => setPaymentForm({...paymentForm, amount: Number(e.target.value)})} /></div>
                        <div className="space-y-3">
                          <label className="text-[10px] font-black uppercase text-gray-400 ml-2">Purpose</label>
                          <select required className="w-full p-4 rounded-2xl bg-gray-50 border-none font-bold outline-none" value={selectedPurpose} onChange={e => setSelectedPurpose(e.target.value)}><option value="Monthly Dues">Monthly Dues</option><option value="Contribution">Contribution</option><option value="Donation">Donation</option><option value="CUSTOM">Other (Custom)...</option></select>
                          {selectedPurpose === 'CUSTOM' && <input required placeholder="Enter custom purpose..." className="w-full p-4 rounded-2xl bg-blue-50 border border-blue-100 font-bold outline-none" value={customPurpose} onChange={e => setCustomPurpose(e.target.value)} />}
                        </div>
                        <div className="grid grid-cols-2 gap-4"><select className="p-4 rounded-2xl bg-gray-50 border-none text-xs font-bold outline-none" value={paymentForm.month} onChange={e => setPaymentForm({...paymentForm, month: e.target.value})}>{MONTHS.map(m => <option key={m}>{m}</option>)}</select><select className="p-4 rounded-2xl bg-gray-50 border-none text-xs font-bold outline-none" value={paymentForm.year} onChange={e => setPaymentForm({...paymentForm, year: e.target.value})}>{YEARS.map(y => <option key={y}>{y}</option>)}</select></div>
                        <button className="w-full bg-blue-700 text-white font-black py-5 rounded-2xl shadow-xl hover:bg-blue-800 active:scale-95 transition-all uppercase tracking-widest text-sm">Post Payment</button>
                     </form>
                  </div>
                </div>
                <div className="lg:col-span-2 space-y-6">
                   <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-sm overflow-hidden">
                      <div className="p-6 border-b border-gray-100 flex flex-col sm:flex-row justify-between sm:items-center gap-4">
                        <h4 className="font-black text-blue-900 uppercase text-lg">Transaction History</h4>
                        <div className="relative w-full sm:w-64"><Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={16} /><input className="w-full pl-10 pr-4 py-2 bg-gray-50 rounded-xl text-xs outline-none focus:ring-2 focus:ring-blue-100" placeholder="Search payers..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} /></div>
                      </div>
                      <div className="overflow-x-auto">
                        <table className="w-full text-left min-w-[500px]">
                          <thead className="bg-gray-50"><tr><th className="px-8 py-5 text-xs font-black text-gray-400 uppercase">Payer</th><th className="px-8 py-5 text-xs font-black text-gray-400 uppercase">Amount</th><th className="px-8 py-5 text-xs font-black text-gray-400 uppercase text-right">Receipt</th></tr></thead>
                          <tbody className="divide-y divide-gray-100">
                            {filteredPayments.map(p => (
                              <tr key={p.id} className="hover:bg-gray-50/30 transition-colors">
                                  <td className="px-8 py-6"><p className="font-bold text-gray-900">{p.payerName}</p><p className="text-[10px] font-black text-blue-500 uppercase">{p.description}</p></td>
                                  <td className="px-8 py-6 font-black text-blue-900">₦{p.amount.toLocaleString()}</td>
                                  <td className="px-8 py-6 text-right"><button onClick={() => setPaymentToPreview({ payment: p, user: users.find(u => u.assignedUserId === p.userId) })} className="p-3 bg-blue-50 text-blue-700 rounded-xl hover:bg-blue-100 transition-all"><FileDown size={18} /></button></td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                   </div>
                </div>
              </div>
            )}

            {/* Attendance Tab (Admin/Secretary) */}
            {activeTab === 'attendance' && authRole !== 'USER' && (
              <div className="space-y-6 animate-in fade-in duration-300">
                {attendanceView === 'list' ? (
                  <>
                    <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
                      <h4 className="text-2xl font-black text-blue-900 uppercase">Attendance History</h4>
                      <button onClick={startTakeAttendance} className="flex items-center justify-center space-x-2 px-6 py-3 bg-blue-700 text-white rounded-2xl font-black text-xs uppercase shadow-xl hover:bg-blue-800 transition-all active:scale-95"><Plus size={18} /> <span>Create Session</span></button>
                    </div>
                    <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-sm overflow-hidden">
                      <div className="overflow-x-auto">
                        <table className="w-full text-left min-w-[600px]">
                          <thead className="bg-gray-50"><tr><th className="px-8 py-5 text-xs font-black text-gray-400 uppercase">Event / Location</th><th className="px-8 py-5 text-xs font-black text-gray-400 uppercase">Present</th><th className="px-8 py-5 text-xs font-black text-gray-400 uppercase text-right">Date & Time</th></tr></thead>
                          <tbody className="divide-y divide-gray-100">
                            {attendanceRecords.length === 0 ? (
                              <tr><td colSpan={3} className="px-8 py-10 text-center text-gray-400 italic font-medium">No archived sessions found.</td></tr>
                            ) : attendanceRecords.map(r => (
                              <tr key={r.id} className="hover:bg-gray-50/50 transition-colors">
                                <td className="px-8 py-6"><p className="font-bold text-gray-900">{r.eventName}</p><p className="text-[10px] font-black uppercase text-blue-500">{r.location}</p></td>
                                <td className="px-8 py-6"><span className="px-4 py-1.5 bg-green-50 text-green-700 rounded-full text-[10px] font-black uppercase">{r.entries.filter(e => e.status === 'PRESENT').length} Recorded</span></td>
                                <td className="px-8 py-6 text-right"><p className="text-xs font-bold text-gray-900">{r.date}</p><p className="text-[10px] text-gray-400">{r.time}</p></td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <div className="lg:col-span-1 space-y-6">
                      <div className="bg-white p-8 rounded-[2rem] shadow-sm border border-gray-100">
                        <h4 className="font-black text-blue-900 uppercase mb-8">Session Details</h4>
                        <div className="space-y-6">
                          <div className="space-y-1"><label className="text-[10px] font-black text-gray-400 uppercase ml-2">Event Name</label><input className="w-full p-4 rounded-2xl bg-gray-50 font-bold outline-none border-none focus:ring-2 focus:ring-blue-100" placeholder="e.g. Media Training" value={newEvent.name} onChange={e => setNewEvent({...newEvent, name: e.target.value})} /></div>
                          <div className="space-y-1"><label className="text-[10px] font-black text-gray-400 uppercase ml-2">Location</label><input className="w-full p-4 rounded-2xl bg-gray-50 font-bold outline-none border-none focus:ring-2 focus:ring-blue-100" placeholder="e.g. Media Hub Hall" value={newEvent.location} onChange={e => setNewEvent({...newEvent, location: e.target.value})} /></div>
                          <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-1"><label className="text-[10px] font-black text-gray-400 uppercase ml-2">Date</label><input type="date" className="w-full p-4 rounded-2xl bg-gray-50 font-bold outline-none" value={newEvent.date} onChange={e => setNewEvent({...newEvent, date: e.target.value})} /></div>
                            <div className="space-y-1"><label className="text-[10px] font-black text-gray-400 uppercase ml-2">Time</label><input type="time" className="w-full p-4 rounded-2xl bg-gray-50 font-bold outline-none" value={newEvent.time} onChange={e => setNewEvent({...newEvent, time: e.target.value})} /></div>
                          </div>
                          <div className="space-y-2 pt-4">
                            <button onClick={markAllPresent} className="w-full p-4 rounded-2xl bg-green-50 text-green-700 font-black text-[10px] uppercase border border-green-100 hover:bg-green-100 active:scale-95 transition-all flex items-center justify-center gap-2"><CheckCircle2 size={16}/> <span>Mark All Present</span></button>
                            <button onClick={downloadAttendancePDF} className="w-full p-4 rounded-2xl bg-blue-50 text-blue-700 font-black text-[10px] uppercase border border-blue-100 hover:bg-blue-100 active:scale-95 transition-all flex items-center justify-center gap-2"><Printer size={16}/> <span>Download PDF List</span></button>
                          </div>
                          <div className="flex gap-4 pt-6 border-t border-gray-100">
                            <button onClick={() => setAttendanceView('list')} className="flex-1 p-4 rounded-2xl border border-gray-200 text-gray-400 font-black text-[10px] uppercase hover:bg-gray-50 transition-all">Cancel</button>
                            <button onClick={saveAttendance} className="flex-1 p-4 rounded-2xl bg-blue-900 text-white font-black text-[10px] uppercase shadow-lg shadow-blue-100 active:scale-95 transition-all">Archive Log</button>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="lg:col-span-2">
                      <div className="bg-white rounded-[2.5rem] shadow-sm border border-gray-100 overflow-hidden">
                        <div className="p-8 border-b border-gray-100 bg-gray-50/30 flex justify-between items-center"><h4 className="font-black text-blue-900 uppercase">Member Roll Call</h4><span className="text-[10px] font-black text-blue-700 uppercase bg-blue-50 px-4 py-1.5 rounded-full">{users.filter(u => u.status === 'APPROVED').length} Members Listed</span></div>
                        <div className="max-h-[600px] overflow-y-auto custom-scrollbar">
                          <table className="w-full text-left">
                            <tbody className="divide-y divide-gray-100">
                              {users.filter(u => u.status === 'APPROVED').map(u => (
                                <tr key={u.id} className="hover:bg-gray-50/50 transition-colors">
                                  <td className="px-8 py-5"><p className="font-bold text-gray-900 text-sm">{u.fullName}</p><p className="text-[10px] font-mono text-blue-600 font-bold">{u.assignedUserId}</p></td>
                                  <td className="px-8 py-5 text-right flex justify-end gap-3">
                                    <button onClick={() => setCurrentAttendance(prev => ({...prev, [u.id]: 'ABSENT'}))} className={`px-5 py-2.5 rounded-xl text-[10px] font-black uppercase transition-all flex items-center gap-2 ${currentAttendance[u.id] === 'ABSENT' ? 'bg-red-600 text-white shadow-lg shadow-red-100' : 'bg-gray-100 text-gray-400 hover:bg-gray-200'}`}><UserRoundX size={14}/> <span>Absent</span></button>
                                    <button onClick={() => setCurrentAttendance(prev => ({...prev, [u.id]: 'PRESENT'}))} className={`px-5 py-2.5 rounded-xl text-[10px] font-black uppercase transition-all flex items-center gap-2 ${currentAttendance[u.id] === 'PRESENT' ? 'bg-green-600 text-white shadow-lg shadow-green-100' : 'bg-gray-100 text-gray-400 hover:bg-gray-200'}`}><UserRoundCheck size={14}/> <span>Present</span></button>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Admin Directory Tab */}
            {activeTab === 'users' && authRole !== 'USER' && (
              <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-300">
                  <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
                    <h4 className="text-2xl font-black text-blue-900 uppercase">Hub Directory</h4>
                    <div className="flex flex-wrap gap-2">
                       {authRole === 'ADMIN' && <button onClick={() => setIsAddUserModalOpen(true)} className="flex-1 sm:flex-none flex items-center justify-center space-x-2 px-6 py-3 bg-blue-900 text-white rounded-2xl font-black text-xs uppercase shadow-xl hover:scale-105 transition-all"><UserPlus2 size={16} /> <span>New Member</span></button>}
                       <button onClick={exportUsersCSV} className="flex-1 sm:flex-none flex items-center justify-center space-x-2 px-6 py-3 bg-gray-100 text-gray-700 border border-gray-200 rounded-2xl font-black text-xs uppercase hover:bg-gray-200 transition-colors"><FileSpreadsheet size={16} /> <span>Export CSV</span></button>
                    </div>
                  </div>
                  <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left min-w-[800px]">
                        <thead className="bg-gray-50"><tr><th className="px-8 py-5 text-xs font-black text-gray-400 uppercase">Member Details</th><th className="px-8 py-5 text-xs font-black text-gray-400 uppercase">User ID</th><th className="px-8 py-5 text-xs font-black text-gray-400 uppercase">Password</th><th className="px-8 py-5 text-xs font-black text-gray-400 uppercase">Status</th><th className="px-8 py-5 text-xs font-black text-gray-400 uppercase text-right">Actions</th></tr></thead>
                        <tbody className="divide-y divide-gray-100">
                            {users.map(u => (
                              <tr key={u.id} className="hover:bg-gray-50/50 transition-colors">
                                <td className="px-8 py-6"><p className="font-bold text-gray-900">{u.fullName}</p><p className="text-[10px] font-black uppercase text-gray-400">{u.parish}</p></td>
                                <td className="px-8 py-6">
                                  {u.status === 'PENDING' && authRole === 'ADMIN' ? (
                                    <div className="flex items-center gap-1 font-mono text-[10px]">
                                       <span className="text-gray-400">WCCRM-USER-ID-</span>
                                       <input 
                                         maxLength={4} 
                                         className="w-12 px-1 py-1 bg-white border border-gray-200 rounded outline-none focus:ring-1 focus:ring-blue-400"
                                         onKeyDown={e => {
                                           if (e.key === 'Enter') {
                                             assignUserId(u.id, (e.target as HTMLInputElement).value);
                                           }
                                         }} 
                                       />
                                       <button className="text-[8px] font-black text-blue-600 bg-blue-50 px-2 py-1 rounded-md uppercase">Enter</button>
                                    </div>
                                  ) : <span className="font-mono text-[10px] md:text-xs font-black text-blue-700">{u.assignedUserId}</span>}
                                </td>
                                <td className="px-8 py-6 flex items-center gap-2">
                                  <Key size={14} className="text-gray-400" />
                                  <span className="font-mono text-[10px] font-bold text-gray-600 bg-gray-100 px-2 py-1 rounded-md">{u.password}</span>
                                </td>
                                <td className="px-8 py-6"><span className={`px-3 py-1.5 rounded-full text-[9px] font-black uppercase ${u.status === 'APPROVED' ? 'bg-green-50 text-green-700' : 'bg-orange-50 text-orange-700'}`}>{u.status}</span></td>
                                <td className="px-8 py-6 text-right space-x-2">
                                  <button onClick={() => { setUserToEdit(u); setIsEditModalOpen(true); }} className="p-2 text-gray-400 hover:text-blue-600 transition-colors"><Edit size={16} /></button>
                                  {authRole === 'ADMIN' && <button onClick={() => triggerConfirm('Delete Member', `Remove ${u.fullName} from IHIALA MEDIA portal?`, () => setUsers(users.filter(usr => usr.id !== u.id)))} className="p-2 text-gray-400 hover:text-red-600 transition-colors"><Trash2 size={16} /></button>}
                                </td>
                              </tr>
                            ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
              </div>
            )}

            {/* Settings Tab (Admin Only) */}
            {activeTab === 'settings' && authRole === 'ADMIN' && (
               <div className="max-w-5xl mx-auto space-y-8 animate-in slide-in-from-bottom-4 duration-300">
                  <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4"><h3 className="text-2xl md:text-3xl font-black text-blue-900 uppercase">System Configuration</h3><button onClick={() => { setSettings(tempSettings); showNotify('success', 'Changes Applied', 'System parameters updated successfully.'); }} className="w-full sm:w-auto px-10 py-3.5 bg-blue-700 text-white rounded-2xl font-black text-xs uppercase shadow-xl hover:scale-105 active:scale-95 transition-all flex items-center justify-center gap-2"><Save size={18} /> Save Settings</button></div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                     <div className="bg-white p-8 md:p-10 rounded-[2.5rem] md:rounded-[3rem] shadow-sm border border-gray-100 space-y-8">
                        <h4 className="text-xl font-black text-gray-800 uppercase flex items-center"><Palette size={24} className="mr-3 text-blue-700" /> Site Identity</h4>
                        <div className="space-y-6">
                           <div><label className="block text-[10px] font-black text-gray-400 uppercase mb-2">Portal Title</label><input className="w-full p-4 rounded-2xl bg-gray-50 border-none font-bold outline-none focus:ring-2 focus:ring-blue-100 text-sm" value={tempSettings.siteName} onChange={e => setTempSettings({...tempSettings, siteName: e.target.value})} /></div>
                           
                           {/* Parish Management */}
                           <div className="space-y-4">
                              <label className="block text-[10px] font-black text-gray-400 uppercase ml-2">Parish Registry</label>
                              <div className="p-6 bg-gray-50 rounded-[2rem] border border-gray-100 space-y-4">
                                <div className="flex gap-2">
                                  <input 
                                    className="flex-1 p-3 rounded-xl bg-white border border-gray-200 text-xs font-bold outline-none focus:ring-2 focus:ring-blue-100" 
                                    placeholder="Add new parish..." 
                                    value={newParishName}
                                    onChange={e => setNewParishName(e.target.value)}
                                  />
                                  <button 
                                    onClick={() => {
                                      if (newParishName.trim()) {
                                        setTempSettings({...tempSettings, parishes: [...tempSettings.parishes, newParishName.trim()]});
                                        setNewParishName('');
                                      }
                                    }}
                                    className="p-3 bg-blue-900 text-white rounded-xl hover:bg-blue-800"
                                  >
                                    <Plus size={18} />
                                  </button>
                                </div>
                                <div className="flex flex-wrap gap-2">
                                  {tempSettings.parishes.map((p, i) => (
                                    <span key={i} className="flex items-center gap-2 px-3 py-1.5 bg-white border border-gray-200 rounded-lg text-[10px] font-black text-gray-600 uppercase">
                                      {p}
                                      <button onClick={() => setTempSettings({...tempSettings, parishes: tempSettings.parishes.filter((_, idx) => idx !== i)})} className="text-red-400 hover:text-red-600">
                                        <X size={12} />
                                      </button>
                                    </span>
                                  ))}
                                </div>
                              </div>
                           </div>

                           <div className="space-y-4">
                              <label className="block text-[10px] font-black text-gray-400 uppercase ml-2">Logo & Branding</label>
                              <div className="flex flex-col sm:flex-row items-center gap-6 p-6 bg-gray-50 rounded-[2rem] border border-gray-100">
                                 <Logo type={tempSettings.logoType} color={tempSettings.brandColor} logoUrl={tempSettings.logoUrl} className="w-24 h-24" />
                                 <div className="space-y-3 w-full sm:w-auto">
                                   <button onClick={() => fileInputRef.current?.click()} className="w-full px-5 py-3 bg-blue-900 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-blue-800 transition-all flex items-center justify-center gap-2"><Upload size={14} /> Upload Logo</button>
                                   <p className="text-[10px] text-gray-400 italic text-center sm:text-left">Max size: 2MB (PNG/JPG)</p>
                                   <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleLogoUpload} />
                                 </div>
                              </div>
                           </div>
                           <div className="space-y-4">
                              <label className="block text-[10px] font-black text-gray-400 uppercase ml-2">Authorized Signature</label>
                              <div className="flex flex-col sm:flex-row items-center gap-6 p-6 bg-gray-50 rounded-[2rem] border border-gray-100">
                                 <div className="w-24 h-24 bg-white rounded-xl border border-gray-200 flex items-center justify-center overflow-hidden">
                                    {tempSettings.signatureUrl ? <img src={tempSettings.signatureUrl} alt="Signature Preview" className="max-w-full max-h-full object-contain mix-blend-multiply" /> : <PenTool className="text-gray-200" size={32} />}
                                 </div>
                                 <div className="space-y-3 w-full sm:w-auto">
                                   <button onClick={() => signatureInputRef.current?.click()} className="w-full px-5 py-3 bg-blue-50 text-blue-700 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-blue-100 transition-all flex items-center justify-center gap-2"><PenTool size={14} /> Upload Signature</button>
                                   <p className="text-[10px] text-gray-400 italic text-center sm:text-left">Used on payment receipts</p>
                                   <input ref={signatureInputRef} type="file" accept="image/*" className="hidden" onChange={handleSignatureUpload} />
                                 </div>
                              </div>
                           </div>
                        </div>
                     </div>
                     <div className="bg-white p-8 md:p-10 rounded-[2.5rem] md:rounded-[3rem] shadow-sm border border-gray-100 space-y-8">
                        <h4 className="text-xl font-black text-gray-800 uppercase flex items-center"><Lock size={24} className="mr-3 text-red-600" /> Access Controls</h4>
                        <div className="space-y-6">
                           <div><label className="block text-[10px] font-black text-gray-400 uppercase mb-2">Admin Panel Password</label><input className="w-full p-4 rounded-2xl bg-gray-50 border-none font-mono text-sm outline-none focus:ring-2 focus:ring-blue-100" value={tempSettings.adminPass} onChange={e => setTempSettings({...tempSettings, adminPass: e.target.value})} /></div>
                           <div><label className="block text-[10px] font-black text-gray-400 uppercase mb-2">Secretary Panel Password</label><input className="w-full p-4 rounded-2xl bg-gray-50 border-none font-mono text-sm outline-none focus:ring-2 focus:ring-blue-100" value={tempSettings.secPass} onChange={e => setTempSettings({...tempSettings, secPass: e.target.value})} /></div>
                           <div className="p-6 bg-orange-50 border border-orange-100 rounded-[2rem] flex items-center justify-between">
                              <div><span className="text-xs font-black uppercase text-orange-700">Allow Public Sign-ups</span><p className="text-[9px] text-orange-600 mt-1 font-medium">Allow new members to register accounts via landing page.</p></div>
                              <div className={`w-14 h-7 rounded-full relative transition-all cursor-pointer ${tempSettings.registrationEnabled ? 'bg-orange-600 shadow-inner' : 'bg-gray-300'}`} onClick={() => setTempSettings({...tempSettings, registrationEnabled: !tempSettings.registrationEnabled})}><div className={`absolute top-1 bg-white w-5 h-5 rounded-full transition-all shadow-md ${tempSettings.registrationEnabled ? 'left-8' : 'left-1'}`} /></div>
                           </div>
                        </div>
                     </div>
                  </div>
               </div>
            )}

            {/* Reports Tab (Admin/Secretary) */}
            {activeTab === 'reports' && authRole !== 'USER' && (
              <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-300">
                 <div className="bg-white p-8 md:p-10 rounded-[2.5rem] md:rounded-[3rem] shadow-sm border border-gray-100">
                    <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-6 mb-10">
                       <h4 className="text-2xl font-black text-blue-900 uppercase">Financial Intelligence</h4>
                       <div className="flex flex-wrap gap-4">
                          <button onClick={exportPaymentsCSV} className="flex-1 sm:flex-none flex items-center justify-center space-x-2 px-6 py-3 bg-gray-900 text-white rounded-2xl font-black text-xs uppercase shadow-xl hover:bg-black active:scale-95 transition-all"><FileSpreadsheet size={16} /> <span>CSV Data</span></button>
                          <button onClick={exportPaymentsPDF} className="flex-1 sm:flex-none flex items-center justify-center space-x-2 px-6 py-3 bg-red-600 text-white rounded-2xl font-black text-xs uppercase shadow-xl hover:bg-red-700 active:scale-95 transition-all"><FileDown size={16} /> <span>Full PDF</span></button>
                       </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 pb-8 border-b border-gray-100">
                       <select className="p-4 bg-gray-50 rounded-2xl font-black text-xs outline-none" value={reportFilter.month} onChange={e => setReportFilter({...reportFilter, month: e.target.value})}><option value="">Month: All</option>{MONTHS.map(m => <option key={m}>{m}</option>)}</select>
                       <select className="p-4 bg-gray-50 rounded-2xl font-black text-xs outline-none" value={reportFilter.year} onChange={e => setReportFilter({...reportFilter, year: e.target.value})}><option value="">Year: All</option>{YEARS.map(y => <option key={y}>{y}</option>)}</select>
                       <div className="col-span-1 md:col-span-2 relative"><Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={16} /><input className="w-full pl-10 pr-4 py-4 bg-gray-50 rounded-2xl text-xs font-black outline-none border-none focus:ring-2 focus:ring-blue-100" placeholder="Filter by member name or purpose..." value={reportFilter.search} onChange={e => setReportFilter({...reportFilter, search: e.target.value})} /></div>
                    </div>
                    <div className="mt-8 overflow-x-auto rounded-[2rem] border border-gray-100">
                       <table className="w-full text-left min-w-[700px]">
                          <thead className="bg-gray-50"><tr><th className="px-6 py-5 text-[10px] font-black uppercase text-gray-400">Date Logged</th><th className="px-6 py-5 text-[10px] font-black uppercase text-gray-400">Hub Member</th><th className="px-6 py-5 text-[10px] font-black uppercase text-gray-400 text-right">Amount (₦)</th><th className="px-6 py-5 text-[10px] font-black uppercase text-gray-400">Category</th></tr></thead>
                          <tbody className="divide-y divide-gray-50">
                             {filteredPayments.length === 0 ? (
                               <tr><td colSpan={4} className="px-6 py-12 text-center text-gray-400 italic font-medium">No transactions found for these filters.</td></tr>
                             ) : filteredPayments.map(p => (
                               <tr key={p.id} className="hover:bg-gray-50 transition-colors"><td className="px-6 py-5 text-xs font-bold text-gray-500">{p.date}</td><td className="px-6 py-5 text-sm font-black text-gray-900">{p.payerName}</td><td className="px-6 py-5 text-sm font-black text-blue-800 text-right">₦{p.amount.toLocaleString()}</td><td className="px-6 py-5"><span className="text-[10px] font-black uppercase text-blue-500 bg-blue-50 px-3 py-1.5 rounded-lg">{p.description}</span></td></tr>
                             ))}
                          </tbody>
                       </table>
                    </div>
                 </div>
              </div>
            )}

            {/* Profile Tab (User Only) */}
            {activeTab === 'user-profile' && authRole === 'USER' && (
              <div className="max-w-4xl mx-auto space-y-8 animate-in slide-in-from-bottom-4 duration-300">
                  <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4"><h3 className="text-2xl md:text-3xl font-black text-blue-900 uppercase">Personal Account</h3><button onClick={logout} className="w-full sm:w-auto px-6 py-3 bg-red-50 text-red-600 border border-red-100 rounded-2xl font-black text-[10px] uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-red-100 transition-colors"><Power size={14} /> Log Out System</button></div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div className="bg-white p-8 md:p-10 rounded-[2.5rem] md:rounded-[3rem] shadow-sm border border-gray-100 space-y-8">
                          <h4 className="text-xl font-black text-gray-800 uppercase flex items-center"><UserCircle size={24} className="mr-3 text-blue-700" /> Member Identity</h4>
                          <div className="space-y-6">
                              <div><label className="block text-[10px] font-black text-gray-400 uppercase mb-2">Full Name</label><div className="w-full p-4 rounded-2xl bg-gray-50 font-bold text-gray-900 border border-gray-100">{currentUser.fullName}</div></div>
                              <div><label className="block text-[10px] font-black text-gray-400 uppercase mb-2">Email Access</label><div className="w-full p-4 rounded-2xl bg-gray-50 font-bold text-gray-900 border border-gray-100 truncate">{currentUser.email}</div></div>
                              <div><label className="block text-[10px] font-black text-gray-400 uppercase mb-2">Assigned Portal ID</label><div className="w-full p-4 rounded-2xl bg-blue-50 font-mono font-black text-blue-700 border border-blue-100 text-sm">{currentUser.assignedUserId}</div></div>
                          </div>
                      </div>
                      <div className="bg-white p-8 md:p-10 rounded-[2.5rem] md:rounded-[3rem] shadow-sm border border-gray-100 space-y-8">
                          <h4 className="text-xl font-black text-gray-800 uppercase flex items-center"><Briefcase size={24} className="mr-3 text-blue-700" /> Registry Info</h4>
                          <div className="space-y-6">
                              <div><label className="block text-[10px] font-black text-gray-400 uppercase mb-2">Member Parish</label><div className="w-full p-4 rounded-2xl bg-gray-50 font-bold text-gray-900 border border-gray-100">{currentUser.parish}</div></div>
                              <div><label className="block text-[10px] font-black text-gray-400 uppercase mb-2">Phone Number</label><div className="w-full p-4 rounded-2xl bg-gray-50 font-bold text-gray-900 border border-gray-100">{currentUser.phoneNumber}</div></div>
                              <div className="p-6 bg-blue-50/50 border border-blue-100 rounded-[2rem] flex items-center gap-4"><Info size={24} className="text-blue-600 flex-shrink-0" /><p className="text-[10px] text-blue-700 font-medium leading-relaxed">Identity verification is mandatory. To update your profile details, please contact the Media Hub administrator office directly.</p></div>
                          </div>
                      </div>
                  </div>
              </div>
            )}
          </main>
        </>
      )}
    </div>
  );
};

export default App;
