#!/usr/bin/env node

const AICoreEngine = require('./ai-core/ai-engine');

async function testAI() {
  console.log('🧠 Testing AI Core Engine...\n');
  
  try {
    const aiEngine = new AICoreEngine();
    
    // Test 1: Generate optimal timetable
    console.log('1. Testing timetable generation...');
    const timetableResult = await aiEngine.generateOptimalTimetable({
      subjects: ['507f1f77bcf86cd799439011', '507f1f77bcf86cd799439012'],
      faculty: ['507f1f77bcf86cd799439013', '507f1f77bcf86cd799439014'],
      classrooms: ['507f1f77bcf86cd799439015', '507f1f77bcf86cd799439016'],
      batches: ['507f1f77bcf86cd799439017', '507f1f77bcf86cd799439018'],
      semester: 1,
      academicYear: '2024-25'
    });
    
    console.log('✅ Timetable generation result:', timetableResult.success ? 'SUCCESS' : 'FAILED');
    if (timetableResult.success) {
      console.log(`   Fitness Score: ${timetableResult.fitness}`);
      console.log(`   Recommendations: ${timetableResult.recommendations.length}`);
    }
    
    // Test 2: Predict time slots
    console.log('\n2. Testing time slot prediction...');
    const predictionResult = await aiEngine.predictOptimalTimeSlots(
      '507f1f77bcf86cd799439011',
      '507f1f77bcf86cd799439013',
      '507f1f77bcf86cd799439015'
    );
    
    console.log('✅ Time slot prediction result:', predictionResult.success ? 'SUCCESS' : 'FAILED');
    if (predictionResult.success) {
      console.log(`   Recommendations: ${predictionResult.recommendations.length}`);
    }
    
    // Test 3: Auto-resolve conflicts
    console.log('\n3. Testing conflict resolution...');
    const conflictResult = await aiEngine.autoResolveConflicts();
    
    console.log('✅ Conflict resolution result:', conflictResult.success ? 'SUCCESS' : 'FAILED');
    if (conflictResult.success) {
      console.log(`   Conflicts resolved: ${conflictResult.conflictsResolved}`);
    }
    
    console.log('\n🎉 AI Core Engine tests completed!');
    
  } catch (error) {
    console.error('❌ AI Test Error:', error.message);
  }
}

testAI();
