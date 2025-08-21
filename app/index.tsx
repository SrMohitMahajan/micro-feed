import React, { useState, useCallback, useEffect } from 'react';
import {
  View,
  FlatList,
  RefreshControl,
  ActivityIndicator,
  StyleSheet,
  TouchableOpacity,
  Text,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useAuth } from '@/hooks/useAuth';
import { usePosts } from '@/hooks/usePosts';
import { PostItem } from '@/components/PostItem';
import { Composer } from '@/components/Composer';
import { Toolbar } from '@/components/Toolbar';
import { EmptyState } from '@/components/EmptyState';
import { useTheme } from '@/theme';
import { FeedFilter, PostFilters } from '@/types';
import SignInScreen from './signin';

export default function FeedScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  
  // Debug authentication state
  console.log('FeedScreen: authLoading:', authLoading, 'isAuthenticated:', isAuthenticated, 'user:', user?.username);
  
  // Track authentication state changes
  useEffect(() => {
    console.log('FeedScreen: Authentication state changed - authLoading:', authLoading, 'isAuthenticated:', isAuthenticated);
  }, [authLoading, isAuthenticated]);
  
  const [filter, setFilter] = useState<FeedFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filters: PostFilters = {
    filter,
    search: searchQuery.trim() || undefined,
  };

  const {
    posts,
    isLoading,
    isError,
    error,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
    refetch,
  } = usePosts(filters);

  // Debug: Log the number of posts loaded
  useEffect(() => {
    console.log(`Posts loaded: ${posts.length}, hasNextPage: ${hasNextPage}`);
  }, [posts.length, hasNextPage]);

  const handleLoadMore = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) {
      console.log('Loading more posts...');
      fetchNextPage();
    }
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  const handleRefresh = useCallback(() => {
    refetch();
  }, [refetch]);

  const renderItem = useCallback(({ item }: { item: any }) => (
    <PostItem post={item} />
  ), []);

  const renderFooter = useCallback(() => {
    if (!isFetchingNextPage) return null;
    return (
      <View style={styles.loadingFooter}>
        <ActivityIndicator size="small" color={theme.colors.primary} />
      </View>
    );
  }, [isFetchingNextPage, theme.colors.primary]);

  const renderEmpty = useCallback(() => {
    if (isLoading) return null;
    
    const title = filter === 'mine' ? 'No posts yet' : 'No posts found';
    const message = filter === 'mine' 
      ? 'Create your first post to get started!'
      : searchQuery 
        ? 'Try adjusting your search terms'
        : 'Be the first to share something!';
    
    return <EmptyState title={title} message={message} />;
  }, [isLoading, filter, searchQuery]);

  if (authLoading) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
        </View>
      </SafeAreaView>
    );
  }

  if (!isAuthenticated) {
    return <SignInScreen />;
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: theme.colors.card }]}>
        <Text style={[styles.headerTitle, { color: theme.colors.text }]}>
          Micro Feed
        </Text>
        <TouchableOpacity
          style={styles.profileButton}
          onPress={() => router.push('/profile')}
          accessibilityLabel="Go to profile"
        >
          <Text style={[styles.profileButtonText, { color: theme.colors.primary }]}>
            {user?.username || 'Profile'}
          </Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={posts}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        refreshControl={
          <RefreshControl
            refreshing={isLoading}
            onRefresh={handleRefresh}
            tintColor={theme.colors.primary}
          />
        }
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.5}
        ListHeaderComponent={
          <>
            <Composer onSuccess={handleRefresh} />
            <Toolbar
              filter={filter}
              onFilterChange={setFilter}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
            />
          </>
        }
        ListFooterComponent={renderFooter}
        ListEmptyComponent={renderEmpty}
        removeClippedSubviews={true}
        getItemLayout={(data, index) => ({
          length: 120, // Approximate height of PostItem
          offset: 120 * index,
          index,
        })}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5E5',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  profileButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 20,
    minHeight: 44,
    justifyContent: 'center',
  },
  profileButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingFooter: {
    paddingVertical: 20,
    alignItems: 'center',
  },
});
