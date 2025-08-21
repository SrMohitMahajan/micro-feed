import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  StyleSheet,
} from 'react-native';
import { useTheme } from '@/theme';
import { FeedFilter } from '@/types';

interface ToolbarProps {
  filter: FeedFilter;
  onFilterChange: (filter: FeedFilter) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
}

export const Toolbar = ({
  filter,
  onFilterChange,
  searchQuery,
  onSearchChange,
}: ToolbarProps) => {
  const theme = useTheme();

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.card }]}>
      {/* Filter Tabs */}
      <View style={styles.filterContainer}>
        <TouchableOpacity
          style={[
            styles.filterTab,
            {
              backgroundColor: filter === 'all' ? theme.colors.primary : 'transparent',
            },
          ]}
          onPress={() => onFilterChange('all')}
          accessibilityLabel="Show all posts"
        >
          <Text
            style={[
              styles.filterText,
              {
                color: filter === 'all' ? '#FFFFFF' : theme.colors.text,
              },
            ]}
          >
            All
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[
            styles.filterTab,
            {
              backgroundColor: filter === 'mine' ? theme.colors.primary : 'transparent',
            },
          ]}
          onPress={() => onFilterChange('mine')}
          accessibilityLabel="Show my posts"
        >
          <Text
            style={[
              styles.filterText,
              {
                color: filter === 'mine' ? '#FFFFFF' : theme.colors.text,
              },
            ]}
          >
            Mine
          </Text>
        </TouchableOpacity>
      </View>
      
      {/* Search Input */}
      <View style={styles.searchContainer}>
        <TextInput
          style={[
            styles.searchInput,
            {
              backgroundColor: theme.colors.surface,
              color: theme.colors.text,
              borderColor: theme.colors.border,
            },
          ]}
          placeholder="Search posts..."
          placeholderTextColor={theme.colors.textSecondary}
          value={searchQuery}
          onChangeText={onSearchChange}
          accessibilityLabel="Search posts"
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 16,
    marginHorizontal: 16,
    marginVertical: 8,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  filterContainer: {
    flexDirection: 'row',
    marginBottom: 12,
    borderRadius: 8,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#E5E5E5',
  },
  filterTab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 44,
  },
  filterText: {
    fontSize: 16,
    fontWeight: '600',
  },
  searchContainer: {
    marginTop: 8,
  },
  searchInput: {
    fontSize: 16,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    minHeight: 44,
  },
});

