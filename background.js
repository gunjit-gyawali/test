// Check notification permissions on installation
chrome.runtime.onInstalled.addListener(() => {
    console.log("My Reminder extension installed successfully!");
    
    // Test notification permission
    chrome.notifications.create('test-notification', {
        type: 'basic',
        iconUrl: 'icon128.png',
        title: 'Reminder Extension Ready!',
        message: 'Notifications are working correctly.',
        priority: 2
    }, (notificationId) => {
        if (chrome.runtime.lastError) {
            console.error('Notification error:', chrome.runtime.lastError);
        } else {
            console.log('Test notification created:', notificationId);
            // Auto-clear test notification after 3 seconds
            setTimeout(() => {
                chrome.notifications.clear(notificationId);
            }, 3000);
        }
    });
});

// Handle alarm triggers
chrome.alarms.onAlarm.addListener((alarm) => {
    console.log('Alarm triggered:', alarm.name);
    
    chrome.storage.local.get([alarm.name], (result) => {
        if (chrome.runtime.lastError) {
            console.error('Storage error:', chrome.runtime.lastError);
            return;
        }
        
        const task = result[alarm.name];

        if (task) {
            console.log('Creating notification for task:', task.name);
            
            chrome.notifications.create(alarm.name, {
                type: 'basic',
                iconUrl: 'icon128.png',
                title: 'Reminder!',
                message: task.name,
                priority: 2,
                requireInteraction: true  // Keeps notification visible until user interacts
            }, (notificationId) => {
                if (chrome.runtime.lastError) {
                    console.error('Failed to create notification:', chrome.runtime.lastError);
                } else {
                    console.log('Notification created successfully:', notificationId);
                }
            });

            // Remove the task from storage after showing notification
            chrome.storage.local.remove(alarm.name, () => {
                if (chrome.runtime.lastError) {
                    console.error('Failed to remove task:', chrome.runtime.lastError);
                } else {
                    console.log('Task removed from storage:', alarm.name);
                }
            });
        } else {
            console.warn('No task found for alarm:', alarm.name);
        }
    });
});

// Handle notification clicks
chrome.notifications.onClicked.addListener((notificationId) => {
    console.log('Notification clicked:', notificationId);
    chrome.notifications.clear(notificationId);
});

// Handle notification close
chrome.notifications.onClosed.addListener((notificationId, byUser) => {
    console.log('Notification closed:', notificationId, 'by user:', byUser);
});

// Keep service worker alive (helps with reliability)
chrome.alarms.create('keep-alive', { periodInMinutes: 1 });

chrome.alarms.onAlarm.addListener((alarm) => {
    if (alarm.name === 'keep-alive') {
        // Just log to keep service worker alive
        console.log('Service worker keep-alive ping');
    }
});
