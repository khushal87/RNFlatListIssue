import React, { useState, useRef, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  FlatList,
} from 'react-native';

export type ItemType = {
  id: number;
  text: string;
  timestamp: number;
};

const FlatListMVCPIssueReproduction = () => {
  const [messages, setMessages] = useState([
    { id: 1, text: 'Initial message 1', timestamp: Date.now() },
    { id: 2, text: 'Initial message 2', timestamp: Date.now() },
    { id: 3, text: 'Initial message 3', timestamp: Date.now() },
    { id: 4, text: 'Initial message 4', timestamp: Date.now() },
    { id: 5, text: 'Initial message 5', timestamp: Date.now() },
    { id: 6, text: 'Initial message 6', timestamp: Date.now() },
    { id: 7, text: 'Initial message 7', timestamp: Date.now() },
    { id: 8, text: 'Initial message 8', timestamp: Date.now() },
    { id: 9, text: 'Initial message 9', timestamp: Date.now() },
    { id: 10, text: 'Initial message 10', timestamp: Date.now() },
  ]);

  const [isAdding, setIsAdding] = useState(false);
  const [addCount, setAddCount] = useState(0);
  const [testType, setTestType] = useState('');
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const messageIdRef = useRef(11);

  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  const stopUpdates = useCallback(() => {
    setIsAdding(false);
    setTestType('');
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  // Simulate rapid message additions (like receiving messages quickly in chat)
  const startRapidUpdates = useCallback(() => {
    Alert.alert(
      'Test Instructions',
      '1. Scroll to the middle of the list (around message 5-6)\n2. Press OK to start rapid updates\n3. Watch how your scroll position jumps around',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Start Test',
          onPress: () => {
            setIsAdding(true);
            setAddCount(0);
            setTestType('rapid');

            intervalRef.current = setInterval(() => {
              const newMessage = {
                id: messageIdRef.current++,
                text: `🔥 Rapid msg ${
                  messageIdRef.current - 1
                } - ${new Date().toLocaleTimeString()}`,
                timestamp: Date.now(),
              };

              setMessages(prev => [newMessage, ...prev]);
              setAddCount(prev => prev + 1);

              // Stop after 30 messages
              if (addCount >= 30) {
                stopUpdates();
              }
            }, 200); // Very fast - 80ms interval
          },
        },
      ],
    );
  }, [addCount, stopUpdates]);

  // Slower updates for comparison
  const startSlowUpdates = useCallback(() => {
    Alert.alert(
      'Comparison Test',
      'This will add messages slowly (every 1 second) to show that maintainVisibleContentPosition works fine with slower updates.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Start Slow Test',
          onPress: () => {
            setIsAdding(true);
            setAddCount(0);
            setTestType('slow');

            intervalRef.current = setInterval(() => {
              const newMessage = {
                id: messageIdRef.current++,
                text: `🐌 Slow msg ${
                  messageIdRef.current - 1
                } - ${new Date().toLocaleTimeString()}`,
                timestamp: Date.now(),
              };

              setMessages(prev => [newMessage, ...prev]);
              setAddCount(prev => prev + 1);

              // Stop after 10 messages for slow test
              if (addCount >= 10) {
                stopUpdates();
              }
            }, 1000); // Slow - 1000ms interval
          },
        },
      ],
    );
  }, [addCount, stopUpdates]);

  const resetMessages = useCallback(() => {
    stopUpdates();
    setMessages([
      { id: 1, text: 'Initial message 1', timestamp: Date.now() },
      { id: 2, text: 'Initial message 2', timestamp: Date.now() },
      { id: 3, text: 'Initial message 3', timestamp: Date.now() },
      { id: 4, text: 'Initial message 4', timestamp: Date.now() },
      { id: 5, text: 'Initial message 5', timestamp: Date.now() },
      { id: 6, text: 'Initial message 6', timestamp: Date.now() },
      { id: 7, text: 'Initial message 7', timestamp: Date.now() },
      { id: 8, text: 'Initial message 8', timestamp: Date.now() },
      { id: 9, text: 'Initial message 9', timestamp: Date.now() },
      { id: 10, text: 'Initial message 10', timestamp: Date.now() },
    ]);
    messageIdRef.current = 11;
    setAddCount(0);
  }, [stopUpdates]);

  const renderMessage = ({ item }: { item: ItemType }) => (
    <View
      style={[
        styles.messageContainer,
        { backgroundColor: item.id <= 10 ? '#f5f5f5' : '#e3f2fd' },
      ]}
    >
      <Text style={styles.messageTitle}>Message {item.id}</Text>
      <Text style={styles.messageText}>{item.text}</Text>
      <Text style={styles.timestamp}>
        {new Date(item.timestamp).toLocaleTimeString()}
      </Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>maintainVisibleContentPosition Issue</Text>
        <Text style={styles.subtitle}>
          Status:{' '}
          {isAdding
            ? `Adding ${testType} messages... (${addCount})`
            : 'Stopped'}
        </Text>
        <Text style={styles.subtitle}>Total messages: {messages.length}</Text>
      </View>

      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={[
            styles.button,
            styles.rapidButton,
            isAdding && styles.disabledButton,
          ]}
          onPress={startRapidUpdates}
          disabled={isAdding}
        >
          <Text style={styles.buttonText}>🔥 Rapid Test (200ms)</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.button,
            styles.slowButton,
            isAdding && styles.disabledButton,
          ]}
          onPress={startSlowUpdates}
          disabled={isAdding}
        >
          <Text style={styles.buttonText}>🐌 Slow Test (1000ms)</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={[styles.button, styles.stopButton]}
          onPress={stopUpdates}
        >
          <Text style={styles.buttonText}>Stop</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, styles.resetButton]}
          onPress={resetMessages}
        >
          <Text style={styles.buttonText}>Reset</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={messages}
        keyExtractor={item => item.id.toString()}
        renderItem={renderMessage}
        style={styles.flatList}
        inverted={true}
        // THE PROP THAT SHOULD WORK BUT DOESN'T WITH RAPID UPDATES
        maintainVisibleContentPosition={{
          autoscrollToTopThreshold: 10,
          minIndexForVisible: 0,
        }}
        showsVerticalScrollIndicator={true}
        removeClippedSubviews={false} // Helps with debugging
      />

      <View style={styles.footer}>
        <Text style={styles.footerText}>
          📍 Scroll to middle of list, then start rapid test to see the issue
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    paddingVertical: 50,
  },
  header: {
    padding: 16,
    backgroundColor: '#f8f9fa',
    borderBottomWidth: 1,
    borderBottomColor: '#e9ecef',
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 2,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 8,
  },
  button: {
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    minWidth: 120,
    alignItems: 'center',
  },
  rapidButton: {
    backgroundColor: '#f44336',
  },
  slowButton: {
    backgroundColor: '#4caf50',
  },
  stopButton: {
    backgroundColor: '#ff9800',
  },
  resetButton: {
    backgroundColor: '#607d8b',
  },
  disabledButton: {
    backgroundColor: '#ccc',
  },
  buttonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 14,
  },
  flatList: {
    flex: 1,
  },
  messageContainer: {
    padding: 16,
    margin: 8,
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#2196f3',
  },
  messageTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  messageText: {
    fontSize: 14,
    color: '#555',
    marginBottom: 4,
  },
  timestamp: {
    fontSize: 12,
    color: '#999',
  },
  footer: {
    padding: 16,
    backgroundColor: '#fff3cd',
    borderTopWidth: 1,
    borderTopColor: '#ffeaa7',
  },
  footerText: {
    fontSize: 12,
    color: '#856404',
    textAlign: 'center',
  },
});

export default FlatListMVCPIssueReproduction;
