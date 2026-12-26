// src/screens/CoachScreen.js — AI Life Coach Chat
import React, { useState, useRef, useCallback } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, TextInput,
  StyleSheet, KeyboardAvoidingView, Platform, Animated,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';

import { colors, radius } from '../theme';
import { getCoachReply } from '../utils/api';

const SUGGESTIONS = [
  { label: "I feel stuck in life",           emoji: "😞" },
  { label: "Help me set a meaningful goal",  emoji: "🎯" },
  { label: "I'm anxious and overwhelmed",    emoji: "😰" },
  { label: "Motivate me right now",          emoji: "⚡" },
  { label: "Career advice please",           emoji: "💼" },
  { label: "How do I build confidence?",     emoji: "🦁" },
  { label: "I keep procrastinating",         emoji: "⏳" },
  { label: "Help me stop a bad habit",       emoji: "🚫" },
  { label: "I need to improve my mindset",   emoji: "🧠" },
  { label: "How do I become more productive?",emoji: "📈" },
];

const WELCOME = {
  role: 'assistant',
  content: "Hey there 👋 I'm Lumina — your personal AI life coach, and I'm genuinely happy you're here. I'm not here to give you generic advice or a motivational speech. I'm here to actually *listen* and help you figure things out.\n\nSo... what's really going on? What brought you here today?",
};

export default function CoachScreen() {
  const [messages, setMessages] = useState([WELCOME]);
  const [input, setInput]       = useState('');
  const [loading, setLoading]   = useState(false);
  const scrollRef               = useRef(null);

  async function sendMessage(text) {
    const msg = text || input.trim();
    if (!msg || loading) return;
    setInput('');
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    const userMsg = { role: 'user', content: msg };
    const updated = [...messages, userMsg];
    setMessages(updated);
    setLoading(true);

    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 100);

    // Build messages array (filter out welcome for API)
    const apiMessages = updated
      .filter(m => m.role === 'user' || (m.role === 'assistant' && m !== WELCOME))
      .slice(-12); // keep last 12 for context

    const reply = await getCoachReply(apiMessages);
    const aiMsg = {
      role: 'assistant',
      content: reply || "I hear you. Sometimes the most powerful thing is just to take one small step forward. What's the tiniest action you could take right now?",
    };

    setMessages(prev => [...prev, aiMsg]);
    setLoading(false);
    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 100);
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }

  function clearChat() {
    setMessages([WELCOME]);
    setInput('');
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View style={styles.ava}>
            <Text style={styles.avaText}>L</Text>
            <View style={styles.onlineDot} />
          </View>
          <View>
            <Text style={styles.headerTitle}>Lumina Coach</Text>
            <Text style={styles.headerSub}>Always here for you ✦</Text>
          </View>
        </View>
        <TouchableOpacity style={styles.clearBtn} onPress={clearChat}>
          <Ionicons name="refresh-outline" size={18} color={colors.t2} />
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={110}
      >
        {/* Messages */}
        <ScrollView
          ref={scrollRef}
          style={styles.messagesScroll}
          contentContainerStyle={styles.messagesContent}
          showsVerticalScrollIndicator={false}
          onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: false })}
        >
          {/* Suggestions (only if just welcome message) */}
          {messages.length === 1 && (
            <View style={styles.suggestionsWrap}>
              <Text style={styles.suggestionsLabel}>Try asking...</Text>
              <View style={styles.suggestionsGrid}>
                {SUGGESTIONS.map((s, i) => (
                  <TouchableOpacity
                    key={i}
                    style={styles.suggestionBtn}
                    onPress={() => sendMessage(s.label)}
                    activeOpacity={0.75}
                  >
                    <Text style={styles.suggestionEmoji}>{s.emoji}</Text>
                    <Text style={styles.suggestionText}>{s.label}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}

          {/* Message bubbles */}
          {messages.map((msg, i) => (
            <MessageBubble key={i} message={msg} />
          ))}

          {/* Typing indicator */}
          {loading && (
            <View style={[styles.bubble, styles.bubbleAI]}>
              <TypingIndicator />
            </View>
          )}
        </ScrollView>

        {/* Input bar */}
        <View style={styles.inputBar}>
          <TextInput
            style={styles.input}
            value={input}
            onChangeText={setInput}
            placeholder="Talk to your coach..."
            placeholderTextColor={colors.t3}
            multiline
            maxLength={500}
            onSubmitEditing={() => sendMessage()}
            blurOnSubmit={false}
          />
          <TouchableOpacity
            style={[styles.sendBtn, (!input.trim() || loading) && { opacity: 0.4 }]}
            onPress={() => sendMessage()}
            disabled={!input.trim() || loading}
          >
            <Ionicons name="send" size={18} color="#07070d" />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function MessageBubble({ message }) {
  const isAI = message.role === 'assistant';
  return (
    <View style={[styles.bubbleWrap, isAI ? styles.bubbleWrapAI : styles.bubbleWrapUser]}>
      {isAI && (
        <View style={styles.miniAva}>
          <Text style={styles.miniAvaText}>L</Text>
        </View>
      )}
      <View style={[styles.bubble, isAI ? styles.bubbleAI : styles.bubbleUser]}>
        <Text style={[styles.bubbleText, isAI ? styles.bubbleTextAI : styles.bubbleTextUser]}>
          {message.content}
        </Text>
      </View>
    </View>
  );
}

function TypingIndicator() {
  const [dots] = useState([
    new Animated.Value(0),
    new Animated.Value(0),
    new Animated.Value(0),
  ]);

  React.useEffect(() => {
    const anims = dots.map((dot, i) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(i * 150),
          Animated.timing(dot, { toValue: 1, duration: 300, useNativeDriver: true }),
          Animated.timing(dot, { toValue: 0, duration: 300, useNativeDriver: true }),
        ])
      )
    );
    anims.forEach(a => a.start());
    return () => anims.forEach(a => a.stop());
  }, []);

  return (
    <View style={styles.typingRow}>
      {dots.map((dot, i) => (
        <Animated.View
          key={i}
          style={[styles.typingDot, {
            transform: [{ translateY: dot.interpolate({ inputRange: [0, 1], outputRange: [0, -6] }) }],
          }]}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  safe:             { flex: 1, backgroundColor: colors.void },
  header:           { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 18, paddingTop: 16, paddingBottom: 14, borderBottomWidth: 1, borderBottomColor: colors.border },
  headerLeft:       { flexDirection: 'row', alignItems: 'center', gap: 12 },
  ava:              { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.sage, alignItems: 'center', justifyContent: 'center', position: 'relative' },
  avaText:          { fontSize: 18, fontWeight: '700', color: '#fff' },
  onlineDot:        { position: 'absolute', bottom: 1, right: 1, width: 12, height: 12, borderRadius: 6, backgroundColor: colors.sage, borderWidth: 2, borderColor: colors.void },
  headerTitle:      { fontSize: 16, fontWeight: '700', color: colors.t1 },
  headerSub:        { fontSize: 11, color: colors.t2 },
  clearBtn:         { padding: 10, backgroundColor: colors.s2, borderRadius: radius.md },
  messagesScroll:   { flex: 1 },
  messagesContent:  { padding: 16, paddingBottom: 8 },
  suggestionsWrap:  { marginBottom: 20 },
  suggestionsLabel: { fontSize: 10, color: colors.t2, letterSpacing: 1, textTransform: 'uppercase', fontWeight: '600', marginBottom: 10 },
  suggestionsGrid:  { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  suggestionBtn:    { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: colors.s2, borderWidth: 1, borderColor: colors.border, borderRadius: radius.full, paddingHorizontal: 13, paddingVertical: 8 },
  suggestionEmoji:  { fontSize: 14 },
  suggestionText:   { fontSize: 12, fontWeight: '500', color: colors.t2 },
  bubbleWrap:       { flexDirection: 'row', marginBottom: 12, alignItems: 'flex-end' },
  bubbleWrapAI:     { justifyContent: 'flex-start', gap: 8 },
  bubbleWrapUser:   { justifyContent: 'flex-end' },
  miniAva:          { width: 28, height: 28, borderRadius: 14, backgroundColor: colors.sage, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  miniAvaText:      { fontSize: 12, fontWeight: '700', color: '#fff' },
  bubble:           { maxWidth: '80%', borderRadius: 20, padding: 14 },
  bubbleAI:         { backgroundColor: colors.s2, borderWidth: 1, borderColor: colors.border, borderBottomLeftRadius: 4 },
  bubbleUser:       { backgroundColor: 'rgba(242,201,76,0.15)', borderWidth: 1, borderColor: 'rgba(242,201,76,0.25)', borderBottomRightRadius: 4 },
  bubbleText:       { fontSize: 14, lineHeight: 22 },
  bubbleTextAI:     { color: colors.t1 },
  bubbleTextUser:   { color: colors.t1 },
  typingRow:        { flexDirection: 'row', alignItems: 'center', gap: 5, padding: 4 },
  typingDot:        { width: 7, height: 7, borderRadius: 4, backgroundColor: colors.t2 },
  inputBar:         { flexDirection: 'row', alignItems: 'flex-end', gap: 10, padding: 12, paddingBottom: 16, borderTopWidth: 1, borderTopColor: colors.border, backgroundColor: 'rgba(7,7,13,0.95)' },
  input:            { flex: 1, backgroundColor: colors.s2, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, paddingHorizontal: 16, paddingVertical: 12, color: colors.t1, fontSize: 15, maxHeight: 120 },
  sendBtn:          { width: 46, height: 46, backgroundColor: colors.gold, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
});
