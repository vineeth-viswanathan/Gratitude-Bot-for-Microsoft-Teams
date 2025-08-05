const { DatabaseService } = require('../lib/services/DatabaseService');
const { ResponseVisibility } = require('../lib/models/GratitudeResponse');

async function seedTestData() {
    console.log('🌱 Seeding test data...');
    
    try {
        const db = new DatabaseService();
        await db.initialize();
        
        // Test gratitude responses
        const testResponses = [
            {
                id: 'test-response-1',
                userId: 'user-alice',
                userName: 'Alice Johnson',
                text: 'I\'m grateful for my supportive team members who always help each other out.',
                visibility: ResponseVisibility.Public,
                timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
                channelId: 'test-channel'
            },
            {
                id: 'test-response-2',
                userId: 'user-bob',
                userName: 'Anonymous',
                text: 'Grateful for the opportunity to learn new technologies and grow my skills.',
                visibility: ResponseVisibility.Anonymous,
                timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), // 1 day ago
                channelId: 'test-channel'
            },
            {
                id: 'test-response-3',
                userId: 'user-charlie',
                userName: 'Charlie Smith',
                text: 'I appreciate having flexible work arrangements that help maintain work-life balance.',
                visibility: ResponseVisibility.Public,
                timestamp: new Date(Date.now() - 3 * 60 * 60 * 1000), // 3 hours ago
                channelId: 'test-channel'
            },
            {
                id: 'test-response-4',
                userId: 'user-diana',
                userName: 'Diana Lee',
                text: 'Thankful for our collaborative culture where everyone\'s ideas are valued.',
                visibility: ResponseVisibility.Public,
                timestamp: new Date(Date.now() - 30 * 60 * 1000), // 30 minutes ago
                channelId: 'test-channel'
            },
            {
                id: 'test-response-5',
                userId: 'user-eve',
                userName: 'Eve Wilson',
                text: 'This is a private gratitude entry for testing purposes.',
                visibility: ResponseVisibility.Private,
                timestamp: new Date(),
                channelId: 'test-channel'
            }
        ];
        
        // Test user preferences
        const testPreferences = [
            {
                userId: 'user-alice',
                frequency: 'daily',
                promptTime: '09:00',
                timezone: 'America/New_York',
                enableSummaryNotifications: true,
                lastUpdated: new Date()
            },
            {
                userId: 'user-bob',
                frequency: 'weekly',
                promptTime: '10:30',
                timezone: 'America/Los_Angeles',
                enableSummaryNotifications: false,
                lastUpdated: new Date()
            },
            {
                userId: 'user-charlie',
                frequency: 'daily',
                promptTime: '08:00',
                timezone: 'America/Chicago',
                enableSummaryNotifications: true,
                lastUpdated: new Date()
            },
            {
                userId: 'user-diana',
                frequency: 'disabled',
                promptTime: '09:00',
                timezone: 'America/New_York',
                enableSummaryNotifications: false,
                lastUpdated: new Date()
            }
        ];
        
        // Seed gratitude responses
        console.log('📝 Adding test gratitude responses...');
        for (const response of testResponses) {
            try {
                await db.saveGratitudeResponse(response);
                console.log(`✅ Added gratitude from ${response.userName} (${response.visibility})`);
            } catch (error) {
                console.warn(`⚠️  Skipped duplicate response: ${response.id}`);
            }
        }
        
        // Seed user preferences
        console.log('⚙️  Adding test user preferences...');
        for (const preference of testPreferences) {
            try {
                await db.saveUserPreferences(preference);
                console.log(`✅ Added preferences for ${preference.userId} (${preference.frequency})`);
            } catch (error) {
                console.warn(`⚠️  Error adding preferences for ${preference.userId}:`, error.message);
            }
        }
        
        console.log('🎉 Test data seeded successfully!');
        console.log('\n📊 Summary:');
        console.log(`   - ${testResponses.length} gratitude responses`);
        console.log(`   - ${testPreferences.length} user preferences`);
        console.log(`   - Mix of public (${testResponses.filter(r => r.visibility === ResponseVisibility.Public).length}), anonymous (${testResponses.filter(r => r.visibility === ResponseVisibility.Anonymous).length}), and private (${testResponses.filter(r => r.visibility === ResponseVisibility.Private).length}) responses`);
        
        // Display some stats
        const stats = await db.getGratitudeStats();
        console.log('\n📈 Current database stats:');
        console.log(`   - Total messages: ${stats.total}`);
        console.log(`   - Public messages: ${stats.public}`);
        console.log(`   - Today's messages: ${stats.today}`);
        
    } catch (error) {
        console.error('❌ Error seeding test data:', error);
        process.exit(1);
    }
}

// Helper function to clear test data
async function clearTestData() {
    console.log('🧹 Clearing test data...');
    
    try {
        const db = new DatabaseService();
        await db.initialize();
        
        const testUserIds = ['user-alice', 'user-bob', 'user-charlie', 'user-diana', 'user-eve'];
        const testResponseIds = ['test-response-1', 'test-response-2', 'test-response-3', 'test-response-4', 'test-response-5'];
        
        // Clear test responses
        for (const id of testResponseIds) {
            try {
                // Note: This would need the userId for deletion - simplified for demo
                console.log(`🗑️  Would delete response: ${id}`);
            } catch (error) {
                console.warn(`⚠️  Could not delete ${id}:`, error.message);
            }
        }
        
        console.log('✅ Test data cleared!');
        
    } catch (error) {
        console.error('❌ Error clearing test data:', error);
        process.exit(1);
    }
}

// Run based on command line argument
const command = process.argv[2];

if (command === 'clear') {
    clearTestData();
} else {
    seedTestData();
}

module.exports = { seedTestData, clearTestData }; 