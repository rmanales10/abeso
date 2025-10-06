'use client'

import { useState, useEffect } from 'react'
import { Shield, Users, Mail, MessageSquare, Settings, History, Plus, Trash2, Edit, ChevronDown, Clock } from 'lucide-react'

interface EmailRecipient {
    id: string
    email: string
    name: string
    active: boolean
}

interface SmsRecipient {
    id: string
    phone: string
    name: string
    active: boolean
}

interface DetectionHistory {
    id: string
    timestamp: string
    commonName: string | null
    scientificName: string | null
    category: string | null
    confidenceNote: string | null
    keyFeatures: any
    safetyNote: string | null
    imageBase64: string | null
    hint: string | null
    createdAt: string
    updatedAt: string
}

interface DetectionFilter {
    id: string
    objectClass: string
    enabled: boolean
    description: string
    category: string
}

export default function AdminPanel() {
    const [activeTab, setActiveTab] = useState('dashboard')
    const [emailRecipients, setEmailRecipients] = useState<EmailRecipient[]>([])
    const [smsRecipients, setSmsRecipients] = useState<SmsRecipient[]>([])
    const [detectionHistory, setDetectionHistory] = useState<DetectionHistory[]>([])
    const [detectionFilters, setDetectionFilters] = useState<DetectionFilter[]>([])
    const [isLoading, setIsLoading] = useState(true)

    // Load data on component mount
    useEffect(() => {
        loadData()
    }, [])

    const loadData = async () => {
        try {
            console.log('🔄 Loading admin data...')
            const [emailRes, smsRes, historyRes, filtersRes] = await Promise.all([
                fetch('/api/admin/email-recipients'),
                fetch('/api/admin/sms-recipients'),
                fetch('/api/admin/detection-history'),
                fetch('/api/admin/detection-filters')
            ])

            console.log('📊 API Response Status:', {
                email: emailRes.status,
                sms: smsRes.status,
                history: historyRes.status,
                filters: filtersRes.status
            })

            if (emailRes.ok) {
                const emailData = await emailRes.json()
                console.log('✅ Email recipients loaded:', emailData.length)
                setEmailRecipients(emailData)
            } else {
                console.error('❌ Failed to load email recipients:', emailRes.statusText)
            }

            if (smsRes.ok) {
                const smsData = await smsRes.json()
                console.log('✅ SMS recipients loaded:', smsData.length)
                setSmsRecipients(smsData)
            } else {
                console.error('❌ Failed to load SMS recipients:', smsRes.statusText)
            }

            if (historyRes.ok) {
                const historyData = await historyRes.json()
                console.log('✅ Detection history loaded:', historyData.length)
                setDetectionHistory(historyData)
            } else {
                console.error('❌ Failed to load detection history:', historyRes.statusText)
            }

            if (filtersRes.ok) {
                const filtersData = await filtersRes.json()
                console.log('✅ Detection filters loaded:', filtersData.length)
                setDetectionFilters(filtersData)
            } else {
                console.error('❌ Failed to load detection filters:', filtersRes.statusText)
            }
        } catch (error) {
            console.error('❌ Error loading data:', error)
        } finally {
            setIsLoading(false)
        }
    }

    const addEmailRecipient = async (email: string, name: string) => {
        try {
            console.log('📧 Adding email recipient:', { email, name })
            const response = await fetch('/api/admin/email-recipients', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, name })
            })

            if (response.ok) {
                console.log('✅ Email recipient added successfully')
                loadData()
            } else {
                const errorData = await response.json()
                console.error('❌ Failed to add email recipient:', response.status, errorData)
            }
        } catch (error) {
            console.error('❌ Error adding email recipient:', error)
        }
    }

    const addSmsRecipient = async (phone: string, name: string) => {
        try {
            console.log('📱 Adding SMS recipient:', { phone, name })
            const response = await fetch('/api/admin/sms-recipients', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ phone, name })
            })

            if (response.ok) {
                console.log('✅ SMS recipient added successfully')
                loadData()
            } else {
                const errorData = await response.json()
                console.error('❌ Failed to add SMS recipient:', response.status, errorData)
            }
        } catch (error) {
            console.error('❌ Error adding SMS recipient:', error)
        }
    }

    const toggleRecipient = async (type: 'email' | 'sms', id: string, active: boolean) => {
        try {
            // First get the current recipient data
            const getResponse = await fetch(`/api/admin/${type}-recipients`)
            if (!getResponse.ok) return

            const recipients = await getResponse.json()
            const recipient = recipients.find((r: any) => r.id === id)
            if (!recipient) return

            // Update with current data plus new active status
            const response = await fetch(`/api/admin/${type}-recipients/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    email: recipient.email,
                    phone: recipient.phone,
                    name: recipient.name,
                    active: active
                })
            })

            if (response.ok) {
                loadData()
            }
        } catch (error) {
            console.error('Error toggling recipient:', error)
        }
    }

    const deleteRecipient = async (type: 'email' | 'sms', id: string) => {
        try {
            const response = await fetch(`/api/admin/${type}-recipients/${id}`, {
                method: 'DELETE'
            })

            if (response.ok) {
                loadData()
            }
        } catch (error) {
            console.error('Error deleting recipient:', error)
        }
    }

    const updateDetectionFilter = async (id: string, updates: Partial<DetectionFilter>) => {
        try {
            console.log('🔄 Updating filter:', id, 'with updates:', updates)
            const response = await fetch(`/api/admin/detection-filters/${id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(updates)
            })

            console.log('📡 Response status:', response.status)

            if (response.ok) {
                const updatedFilter = await response.json()
                console.log('✅ Filter updated successfully:', updatedFilter)

                // Update local state
                setDetectionFilters(prev =>
                    prev.map(filter =>
                        filter.id === id ? { ...filter, ...updates } : filter
                    )
                )

                console.log('✅ Local state updated')
            } else {
                const errorText = await response.text()
                console.error('❌ Failed to update filter:', response.status, errorText)
            }
        } catch (error) {
            console.error('❌ Error updating detection filter:', error)
        }
    }

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <header className="bg-white shadow-sm border-b">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between items-center h-16">
                        <div className="flex items-center space-x-3">
                            <Shield className="w-8 h-8 text-primary" />
                            <h1 className="text-2xl font-bold text-gray-900">Rice Guard Admin</h1>
                        </div>
                        <a
                            href="/"
                            className="text-gray-600 hover:text-gray-900"
                        >
                            ← Back to Detection
                        </a>
                    </div>
                </div>
            </header>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Navigation Tabs */}
                <div className="mb-8">
                    <nav className="flex space-x-8">
                        {[
                            { id: 'dashboard', label: 'Dashboard', icon: History },
                            { id: 'email', label: 'Email Recipients', icon: Mail },
                            { id: 'sms', label: 'SMS Recipients', icon: MessageSquare },
                            { id: 'filters', label: 'Detection Filters', icon: Shield },
                            { id: 'settings', label: 'Settings', icon: Settings },
                        ].map((tab) => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`flex items-center space-x-2 py-2 px-1 border-b-2 font-medium text-sm ${activeTab === tab.id
                                    ? 'border-primary text-primary'
                                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                    }`}
                            >
                                <tab.icon className="w-4 h-4" />
                                <span>{tab.label}</span>
                            </button>
                        ))}
                    </nav>
                </div>

                {/* Dashboard Tab */}
                {activeTab === 'dashboard' && (
                    <div className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <div className="card p-6">
                                <div className="flex items-center">
                                    <div className="p-2 bg-blue-100 rounded-lg">
                                        <Mail className="w-6 h-6 text-blue-600" />
                                    </div>
                                    <div className="ml-4">
                                        <p className="text-sm font-medium text-gray-600">Email Recipients</p>
                                        <p className="text-2xl font-bold text-gray-900">
                                            {emailRecipients.filter(r => r.active).length}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div className="card p-6">
                                <div className="flex items-center">
                                    <div className="p-2 bg-green-100 rounded-lg">
                                        <MessageSquare className="w-6 h-6 text-green-600" />
                                    </div>
                                    <div className="ml-4">
                                        <p className="text-sm font-medium text-gray-600">SMS Recipients</p>
                                        <p className="text-2xl font-bold text-gray-900">
                                            {smsRecipients.filter(r => r.active).length}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div className="card p-6">
                                <div className="flex items-center">
                                    <div className="p-2 bg-purple-100 rounded-lg">
                                        <History className="w-6 h-6 text-purple-600" />
                                    </div>
                                    <div className="ml-4">
                                        <p className="text-sm font-medium text-gray-600">Total Detections</p>
                                        <p className="text-2xl font-bold text-gray-900">{detectionHistory.length}</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="card p-6">
                            <h3 className="text-lg font-semibold mb-4">Recent Detections</h3>
                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-gray-200">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Timestamp
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Organism
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Category
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Notifications
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white divide-y divide-gray-200">
                                        {detectionHistory.slice(0, 10).map((detection) => (
                                            <tr key={detection.id}>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                    {new Date(detection.timestamp).toLocaleString()}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                    {detection.commonName || detection.scientificName || 'Unknown'}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                    {detection.category || 'Unknown'}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                    <div className="flex space-x-2">
                                                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                                                            Category: {detection.category || 'N/A'}
                                                        </span>
                                                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                                            Hint: {detection.hint || 'N/A'}
                                                        </span>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                )}

                {/* Email Recipients Tab */}
                {activeTab === 'email' && (
                    <EmailRecipientsTab
                        recipients={emailRecipients}
                        onAdd={addEmailRecipient}
                        onToggle={(id, active) => toggleRecipient('email', id, active)}
                        onDelete={(id) => deleteRecipient('email', id)}
                    />
                )}

                {/* SMS Recipients Tab */}
                {activeTab === 'sms' && (
                    <SmsRecipientsTab
                        recipients={smsRecipients}
                        onAdd={addSmsRecipient}
                        onToggle={(id, active) => toggleRecipient('sms', id, active)}
                        onDelete={(id) => deleteRecipient('sms', id)}
                    />
                )}


                {/* Detection Filters Tab */}
                {activeTab === 'filters' && (
                    <DetectionFiltersTab
                        filters={detectionFilters}
                        onUpdate={updateDetectionFilter}
                    />
                )}

                {/* Settings Tab */}
                {activeTab === 'settings' && (
                    <SettingsTab />
                )}
            </div>
        </div>
    )
}

// Email Recipients Component
function EmailRecipientsTab({
    recipients,
    onAdd,
    onToggle,
    onDelete
}: {
    recipients: EmailRecipient[]
    onAdd: (email: string, name: string) => void
    onToggle: (id: string, active: boolean) => void
    onDelete: (id: string) => void
}) {
    const [showAddForm, setShowAddForm] = useState(false)
    const [email, setEmail] = useState('')
    const [name, setName] = useState('')

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        if (email && name) {
            onAdd(email, name)
            setEmail('')
            setName('')
            setShowAddForm(false)
        }
    }

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-gray-900">Email Recipients</h2>
                <button
                    onClick={() => setShowAddForm(true)}
                    className="btn-primary flex items-center space-x-2"
                >
                    <Plus className="w-4 h-4" />
                    <span>Add Recipient</span>
                </button>
            </div>

            {showAddForm && (
                <div className="card p-6">
                    <h3 className="text-lg font-semibold mb-4">Add Email Recipient</h3>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Name
                            </label>
                            <input
                                type="text"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                className="input-field"
                                placeholder="Enter recipient name"
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Email
                            </label>
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="input-field"
                                placeholder="Enter email address"
                                required
                            />
                        </div>
                        <div className="flex space-x-2">
                            <button type="submit" className="btn-primary">
                                Add Recipient
                            </button>
                            <button
                                type="button"
                                onClick={() => setShowAddForm(false)}
                                className="btn-secondary"
                            >
                                Cancel
                            </button>
                        </div>
                    </form>
                </div>
            )}

            <div className="card p-6">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Name
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Email
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Status
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Actions
                                </th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {recipients.map((recipient) => (
                                <tr key={recipient.id}>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                        {recipient.name}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                        {recipient.email}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span
                                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${recipient.active
                                                ? 'bg-green-100 text-green-800'
                                                : 'bg-red-100 text-red-800'
                                                }`}
                                        >
                                            {recipient.active ? 'Active' : 'Inactive'}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                        <div className="flex space-x-2">
                                            <button
                                                onClick={() => onToggle(recipient.id, !recipient.active)}
                                                className="text-blue-600 hover:text-blue-900"
                                            >
                                                {recipient.active ? 'Deactivate' : 'Activate'}
                                            </button>
                                            <button
                                                onClick={() => onDelete(recipient.id)}
                                                className="text-red-600 hover:text-red-900"
                                            >
                                                Delete
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    )
}

// SMS Recipients Component
function SmsRecipientsTab({
    recipients,
    onAdd,
    onToggle,
    onDelete
}: {
    recipients: SmsRecipient[]
    onAdd: (phone: string, name: string) => void
    onToggle: (id: string, active: boolean) => void
    onDelete: (id: string) => void
}) {
    const [showAddForm, setShowAddForm] = useState(false)
    const [phone, setPhone] = useState('')
    const [name, setName] = useState('')

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        if (phone && name) {
            onAdd(phone, name)
            setPhone('')
            setName('')
            setShowAddForm(false)
        }
    }

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-gray-900">SMS Recipients</h2>
                <button
                    onClick={() => setShowAddForm(true)}
                    className="btn-primary flex items-center space-x-2"
                >
                    <Plus className="w-4 h-4" />
                    <span>Add Recipient</span>
                </button>
            </div>

            {showAddForm && (
                <div className="card p-6">
                    <h3 className="text-lg font-semibold mb-4">Add SMS Recipient</h3>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Name
                            </label>
                            <input
                                type="text"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                className="input-field"
                                placeholder="Enter recipient name"
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Phone Number
                            </label>
                            <input
                                type="tel"
                                value={phone}
                                onChange={(e) => setPhone(e.target.value)}
                                className="input-field"
                                placeholder="Enter phone number"
                                required
                            />
                        </div>
                        <div className="flex space-x-2">
                            <button type="submit" className="btn-primary">
                                Add Recipient
                            </button>
                            <button
                                type="button"
                                onClick={() => setShowAddForm(false)}
                                className="btn-secondary"
                            >
                                Cancel
                            </button>
                        </div>
                    </form>
                </div>
            )}

            <div className="card p-6">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Name
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Phone
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Status
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Actions
                                </th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {recipients.map((recipient) => (
                                <tr key={recipient.id}>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                        {recipient.name}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                        {recipient.phone}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span
                                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${recipient.active
                                                ? 'bg-green-100 text-green-800'
                                                : 'bg-red-100 text-red-800'
                                                }`}
                                        >
                                            {recipient.active ? 'Active' : 'Inactive'}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                        <div className="flex space-x-2">
                                            <button
                                                onClick={() => onToggle(recipient.id, !recipient.active)}
                                                className="text-blue-600 hover:text-blue-900"
                                            >
                                                {recipient.active ? 'Deactivate' : 'Activate'}
                                            </button>
                                            <button
                                                onClick={() => onDelete(recipient.id)}
                                                className="text-red-600 hover:text-red-900"
                                            >
                                                Delete
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    )
}

// Settings Component
function SettingsTab() {
    const [settings, setSettings] = useState<any>(null)
    const [isLoading, setIsLoading] = useState(true)
    const [isSaving, setIsSaving] = useState(false)

    useEffect(() => {
        loadSettings()
    }, [])

    const loadSettings = async () => {
        try {
            const response = await fetch('/api/admin/settings')
            if (response.ok) {
                const data = await response.json()
                setSettings(data)
            }
        } catch (error) {
            console.error('Error loading settings:', error)
        } finally {
            setIsLoading(false)
        }
    }

    const saveSettings = async () => {
        setIsSaving(true)
        try {
            const response = await fetch('/api/admin/settings', {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    analysisDelaySettings: settings?.analysisDelaySettings || {
                        preAnalysisDelay: 30,
                        postAnalysisDelay: 30
                    }
                })
            })

            if (response.ok) {
                const data = await response.json()
                setSettings(data)
                alert('Settings saved successfully!')
            } else {
                alert('Failed to save settings')
            }
        } catch (error) {
            console.error('Error saving settings:', error)
            alert('Error saving settings')
        } finally {
            setIsSaving(false)
        }
    }

    if (isLoading) {
        return (
            <div className="flex items-center justify-center p-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
            </div>
        )
    }

    return (
        <div className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-900">System Settings</h2>


            {/* Analysis Delay Settings */}
            <div className="card p-6">
                <h3 className="text-lg font-semibold mb-4 flex items-center space-x-2">
                    <Clock className="w-5 h-5 text-green-600" />
                    <span>Analysis Delay Settings</span>
                </h3>
                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Pre-Analysis Delay
                        </label>
                        <p className="text-sm text-gray-500 mb-3">
                            Wait time before starting Gemini AI analysis when objects are detected (0 = immediate analysis)
                        </p>
                        <div className="flex items-center space-x-4">
                            <input
                                type="number"
                                value={settings?.analysisDelaySettings?.preAnalysisDelay || 30}
                                onChange={(e) => {
                                    const newSettings = {
                                        ...settings,
                                        analysisDelaySettings: {
                                            ...settings?.analysisDelaySettings,
                                            preAnalysisDelay: Number(e.target.value)
                                        }
                                    }
                                    setSettings(newSettings)
                                }}
                                min="0"
                                max="300"
                                className="input-field w-32"
                            />
                            <span className="text-sm text-gray-600">seconds</span>
                        </div>
                        <p className="text-xs text-gray-400 mt-2">
                            {settings?.analysisDelaySettings?.preAnalysisDelay === 0 ? (
                                <span className="text-orange-600 font-medium">Disabled - analysis starts immediately</span>
                            ) : (
                                <span>
                                    Analysis will wait {settings?.analysisDelaySettings?.preAnalysisDelay || 30} seconds before starting
                                </span>
                            )}
                        </p>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Post-Analysis Delay
                        </label>
                        <p className="text-sm text-gray-500 mb-3">
                            Wait time after analysis completes before allowing next analysis (prevents rapid-fire analysis)
                        </p>
                        <div className="flex items-center space-x-4">
                            <input
                                type="number"
                                value={settings?.analysisDelaySettings?.postAnalysisDelay || 30}
                                onChange={(e) => {
                                    const newSettings = {
                                        ...settings,
                                        analysisDelaySettings: {
                                            ...settings?.analysisDelaySettings,
                                            postAnalysisDelay: Number(e.target.value)
                                        }
                                    }
                                    setSettings(newSettings)
                                }}
                                min="0"
                                max="300"
                                className="input-field w-32"
                            />
                            <span className="text-sm text-gray-600">seconds</span>
                        </div>
                        <p className="text-xs text-gray-400 mt-2">
                            {settings?.analysisDelaySettings?.postAnalysisDelay === 0 ? (
                                <span className="text-orange-600 font-medium">Disabled - no cooldown period</span>
                            ) : (
                                <span>
                                    {settings?.analysisDelaySettings?.postAnalysisDelay || 30} second cooldown after analysis
                                </span>
                            )}
                        </p>
                    </div>
                </div>
            </div>

            <div className="flex justify-end">
                <button
                    onClick={saveSettings}
                    disabled={isSaving}
                    className={`btn-primary flex items-center space-x-2 ${isSaving ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                    {isSaving ? (
                        <>
                            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                            <span>Saving...</span>
                        </>
                    ) : (
                        <>
                            <Settings className="w-4 h-4" />
                            <span>Save Settings</span>
                        </>
                    )}
                </button>
            </div>


        </div>
    )
}

// Detection Filters Component
function DetectionFiltersTab({
    filters,
    onUpdate
}: {
    filters: DetectionFilter[]
    onUpdate: (id: string, updates: Partial<DetectionFilter>) => void
}) {
    const [expandedCategories, setExpandedCategories] = useState<Record<string, boolean>>({})

    // Group filters by category
    const groupedFilters = filters.reduce((acc, filter) => {
        const category = filter.category || 'Other'
        if (!acc[category]) {
            acc[category] = []
        }
        acc[category].push(filter)
        return acc
    }, {} as Record<string, DetectionFilter[]>)

    // Category colors for visual organization
    const categoryColors = {
        'People & Animals': 'bg-green-50 border-green-200 text-green-800',
        'Vehicles': 'bg-blue-50 border-blue-200 text-blue-800',
        'Traffic & Infrastructure': 'bg-yellow-50 border-yellow-200 text-yellow-800',
        'Sports & Recreation': 'bg-purple-50 border-purple-200 text-purple-800',
        'Food & Kitchen Items': 'bg-orange-50 border-orange-200 text-orange-800',
        'Furniture & Household': 'bg-gray-50 border-gray-200 text-gray-800',
        'Personal Items': 'bg-pink-50 border-pink-200 text-pink-800',
        'Other': 'bg-gray-50 border-gray-200 text-gray-800'
    }

    const toggleCategory = (category: string) => {
        setExpandedCategories(prev => ({
            ...prev,
            [category]: !prev[category]
        }))
    }

    const expandAllCategories = () => {
        const allExpanded = Object.keys(groupedFilters).reduce((acc, category) => {
            acc[category] = true
            return acc
        }, {} as Record<string, boolean>)
        setExpandedCategories(allExpanded)
    }

    const collapseAllCategories = () => {
        setExpandedCategories({})
    }

    return (
        <div className="space-y-6">
            <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-2">Detection Filters</h2>
                <p className="text-gray-600">
                    Configure which objects to detect and their confidence thresholds.
                    Objects with disabled filters will be skipped during detection.
                </p>
            </div>

            {/* Category Controls */}
            <div className="flex justify-between items-center">
                <div className="flex space-x-2">
                    <button
                        onClick={expandAllCategories}
                        className="px-3 py-1 text-sm bg-blue-100 text-blue-700 rounded-md hover:bg-blue-200 transition-colors"
                    >
                        Expand All
                    </button>
                    <button
                        onClick={collapseAllCategories}
                        className="px-3 py-1 text-sm bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 transition-colors"
                    >
                        Collapse All
                    </button>
                </div>
                <div className="text-sm text-gray-500">
                    {Object.keys(groupedFilters).length} categories
                </div>
            </div>

            {/* Summary Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-white p-4 rounded-lg border border-gray-200">
                    <div className="text-2xl font-bold text-green-600">
                        {filters.filter(f => f.enabled).length}
                    </div>
                    <div className="text-sm text-gray-600">Enabled Objects</div>
                </div>
                <div className="bg-white p-4 rounded-lg border border-gray-200">
                    <div className="text-2xl font-bold text-red-600">
                        {filters.filter(f => !f.enabled).length}
                    </div>
                    <div className="text-sm text-gray-600">Disabled Objects</div>
                </div>
                <div className="bg-white p-4 rounded-lg border border-gray-200">
                    <div className="text-2xl font-bold text-blue-600">
                        {Object.keys(groupedFilters).length}
                    </div>
                    <div className="text-sm text-gray-600">Categories</div>
                </div>
                <div className="bg-white p-4 rounded-lg border border-gray-200">
                    <div className="text-2xl font-bold text-purple-600">
                        {filters.length}
                    </div>
                    <div className="text-sm text-gray-600">Total Objects</div>
                </div>
            </div>

            {/* Category Groups */}
            <div className="space-y-6">
                {Object.entries(groupedFilters).map(([category, categoryFilters]) => {
                    const isExpanded = expandedCategories[category] || false
                    const enabledCount = categoryFilters.filter(f => f.enabled).length
                    const disabledCount = categoryFilters.filter(f => !f.enabled).length

                    return (
                        <div key={category} className="bg-white rounded-lg shadow">
                            <div
                                className={`px-6 py-4 border-b cursor-pointer hover:opacity-80 transition-opacity ${categoryColors[category as keyof typeof categoryColors] || categoryColors.Other}`}
                                onClick={() => toggleCategory(category)}
                            >
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center space-x-3">
                                        <div className="flex items-center space-x-2">
                                            <span className="text-lg font-medium">{category}</span>
                                            <span className="text-sm font-normal">
                                                ({categoryFilters.length} objects)
                                            </span>
                                        </div>
                                        <div className="flex items-center space-x-2 text-xs">
                                            <span className="px-2 py-1 bg-green-100 text-green-700 rounded-full">
                                                {enabledCount} enabled
                                            </span>
                                            <span className="px-2 py-1 bg-red-100 text-red-700 rounded-full">
                                                {disabledCount} disabled
                                            </span>
                                        </div>
                                    </div>
                                    <div className="flex items-center space-x-2">
                                        <span className="text-sm text-gray-600">
                                            {isExpanded ? 'Hide' : 'Show'}
                                        </span>
                                        <div className={`transform transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`}>
                                            <ChevronDown className="w-5 h-5" />
                                        </div>
                                    </div>
                                </div>
                            </div>
                            {isExpanded && (
                                <div className="p-6">
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                        {categoryFilters.map((filter) => (
                                            <div key={filter.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                                                <div className="flex items-start justify-between mb-3">
                                                    <div className="flex-1">
                                                        <h4 className="text-sm font-medium text-gray-900 capitalize">
                                                            {filter.objectClass}
                                                        </h4>
                                                        <p className="text-xs text-gray-500 mt-1">
                                                            {filter.description}
                                                        </p>
                                                    </div>
                                                    <label className="flex items-center ml-2">
                                                        <input
                                                            type="checkbox"
                                                            checked={filter.enabled}
                                                            onChange={(e) => onUpdate(filter.id, {
                                                                enabled: e.target.checked
                                                            })}
                                                            className="rounded border-gray-300 text-primary focus:ring-primary"
                                                        />
                                                    </label>
                                                </div>

                                                <div className="text-xs text-gray-500">
                                                    <div className="flex items-center justify-between">
                                                        <span>Detection:</span>
                                                        <span className="text-green-600 font-medium">Filter-based only</span>
                                                    </div>
                                                    <div className="text-xs text-gray-400 mt-1">
                                                        No confidence threshold - shows all detections when enabled
                                                    </div>
                                                </div>

                                                <div className="mt-3 flex items-center justify-between">
                                                    <span className={`text-xs px-2 py-1 rounded-full ${filter.enabled
                                                        ? 'bg-green-100 text-green-800'
                                                        : 'bg-red-100 text-red-800'
                                                        }`}>
                                                        {filter.enabled ? 'Enabled' : 'Disabled'}
                                                    </span>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    )
                })}
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex">
                    <div className="flex-shrink-0">
                        <Shield className="h-5 w-5 text-blue-400" />
                    </div>
                    <div className="ml-3">
                        <h3 className="text-sm font-medium text-blue-800">
                            Filter Information
                        </h3>
                        <div className="mt-2 text-sm text-blue-700">
                            <p>
                                • <strong>Enabled</strong> objects will be detected and trigger notifications
                            </p>
                            <p>
                                • <strong>Disabled</strong> objects will be ignored during detection
                            </p>
                            <p>
                                • <strong>Confidence threshold</strong> determines minimum detection confidence
                            </p>
                            <p>
                                • <strong>Categories</strong> help organize objects by type for easier management
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

