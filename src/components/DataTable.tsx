import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Image,
  FlatList,
  Modal,
} from 'react-native';
import { Checkbox } from 'react-native-paper';

interface Action {
  label: string;
  onClick: (row: { [x: string]: unknown }) => void;
}

interface DataTableProps {
  fetchData: (
    params?: { page: number; search?: string } | undefined,
  ) => Promise<{
    data: { [x: string]: string | number }[];
    total?: number;
  }>;
  columns: { label: string; accessor: string }[];
  actions?: Action[];
  loading: boolean;
  isNavigate?: boolean;
  isSearch?: boolean;
  isExport?: boolean;
  hasCheckbox?: boolean;
  onSelectedRows?: (rows: { [x: string]: unknown }[]) => void;
}

export const DataTable: React.FC<DataTableProps> = ({
  fetchData,
  columns,
  actions,
  loading,
  isNavigate = true,
  isSearch = true,
  isExport = true,
  hasCheckbox = false,
  onSelectedRows,
}) => {
  const [data, setData] = useState<{ [x: string]: unknown }[]>([]);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [selectedRows, setSelectedRows] = useState<{ [x: string]: unknown }[]>(
    [],
  );
  const [mediaModalVisible, setMediaModalVisible] = useState(false);
  const [selectedMedia, setSelectedMedia] = useState<string>('');
  const [mediaType, setMediaType] = useState<
    'image' | 'video' | 'audio' | 'document'
  >('image');

  const limit = isNavigate ? 10 : 100000;

  useEffect(() => {
    let isMounted = true;

    const load = async () => {
      try {
        const result = await (isSearch
          ? fetchData({ page, search })
          : fetchData());

        if (isMounted) {
          setData(result.data);
          setTotal(result?.total ?? 0);
          setSelectedRows([]);
        }
      } catch (error) {
        console.error('Failed to fetch data:', error);
      }
    };

    load();

    return () => {
      isMounted = false;
    };
  }, [search, page, fetchData, isSearch, isNavigate]);

  useEffect(() => {
    if (onSelectedRows) {
      onSelectedRows(selectedRows);
    }
  }, [selectedRows, onSelectedRows]);

  const totalPages = Math.ceil(total / limit);

  const handleRowSelection = (
    row: { [x: string]: unknown },
    isChecked: boolean,
  ) => {
    setSelectedRows(prev => {
      if (isChecked) {
        return [...prev, row];
      } else {
        return prev.filter(r => r !== row);
      }
    });
  };

  const handleSelectAll = (isChecked: boolean) => {
    if (isChecked) {
      setSelectedRows([...data]);
    } else {
      setSelectedRows([]);
    }
  };

  const openMedia = (
    url: string,
    type: 'image' | 'video' | 'audio' | 'document',
  ) => {
    setSelectedMedia(url);
    setMediaType(type);
    setMediaModalVisible(true);
  };

  const renderCellContent = (value: unknown) => {
    if (!value) return <Text style={styles.emptyText}>-</Text>;

    if (typeof value === 'string') {
      const lower = value.toLowerCase();

      if (/\.(jpg|jpeg|png|gif|webp|svg)$/i.test(lower)) {
        return (
          <TouchableOpacity onPress={() => openMedia(value, 'image')}>
            <Image source={{ uri: value }} style={styles.mediaPreview} />
          </TouchableOpacity>
        );
      }

      if (/\.(mp4|webm|ogg)$/i.test(lower)) {
        return (
          <TouchableOpacity
            style={styles.documentButton}
            onPress={() => openMedia(value, 'video')}
          >
            <Text>🎥 Play Video</Text>
          </TouchableOpacity>
        );
      }

      if (/\.(mp3|wav|ogg)$/i.test(lower)) {
        return (
          <TouchableOpacity
            style={styles.documentButton}
            onPress={() => openMedia(value, 'audio')}
          >
            <Text>🔊 Play Audio</Text>
          </TouchableOpacity>
        );
      }

      if (/\.(pdf|doc|docx|zip)$/i.test(lower)) {
        return (
          <TouchableOpacity
            style={styles.documentButton}
            onPress={() => openMedia(value, 'document')}
          >
            <Text>📄 Open Document</Text>
          </TouchableOpacity>
        );
      }

      return <Text style={styles.cellText}>{value}</Text>;
    }

    if (typeof value === 'number' || typeof value === 'boolean') {
      return <Text style={styles.cellText}>{String(value)}</Text>;
    }

    return <Text style={styles.cellText}>{JSON.stringify(value)}</Text>;
  };

  const renderHeader = () => (
    <View style={styles.headerRow}>
      {hasCheckbox && (
        <View style={styles.headerCell}>
          <Checkbox
            status={
              selectedRows.length === data.length && data.length > 0
                ? 'checked'
                : 'unchecked'
            }
            onPress={() => handleSelectAll(selectedRows.length !== data.length)}
            disabled={data.length === 0}
          />
        </View>
      )}

      {columns.map(col => (
        <View key={col.accessor} style={styles.headerCell}>
          <Text style={styles.headerText}>{col.label}</Text>
        </View>
      ))}

      {actions && (
        <View style={styles.headerCell}>
          <Text style={styles.headerText}>Actions</Text>
        </View>
      )}
    </View>
  );

  const renderRow = ({ item: row }: { item: any }) => (
    <View style={styles.dataRow}>
      {hasCheckbox && (
        <View style={styles.dataCell}>
          <Checkbox
            status={selectedRows.includes(row) ? 'checked' : 'unchecked'}
            onPress={() => handleRowSelection(row, !selectedRows.includes(row))}
          />
        </View>
      )}

      {columns.map(col => (
        <View key={col.accessor} style={styles.dataCell}>
          {renderCellContent(row[col.accessor])}
        </View>
      ))}

      {actions && (
        <View style={styles.dataCell}>
          <View style={styles.actionContainer}>
            {actions.map((action, idx) => (
              <TouchableOpacity
                key={idx}
                style={styles.actionButton}
                onPress={() => action.onClick(row)}
              >
                <Text style={styles.actionText}>{action.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      )}
    </View>
  );

  const renderSkeleton = () => (
    <View>
      {Array.from({ length: 5 }).map((_, i) => (
        <View key={i} style={styles.skeletonRow}>
          {hasCheckbox && <View style={styles.skeletonCell} />}
          {columns.map((_, idx) => (
            <View key={idx} style={styles.skeletonCell} />
          ))}
          {actions && <View style={styles.skeletonCell} />}
        </View>
      ))}
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Search & Export */}
      <View style={styles.actionsContainer}>
        {isSearch && (
          <TextInput
            style={styles.searchInput}
            placeholder="Search..."
            value={search}
            onChangeText={t => {
              setSearch(t);
              setPage(1);
            }}
          />
        )}

        {isExport && (
          <TouchableOpacity style={styles.exportButton}>
            <Text>📥 Export</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Table */}
      <ScrollView horizontal style={styles.tableContainer}>
        <View style={styles.tableInner}>
          {renderHeader()}
          {loading ? (
            renderSkeleton()
          ) : data.length > 0 ? (
            <FlatList
              data={data}
              renderItem={renderRow}
              keyExtractor={(_, idx) => idx.toString()}
            />
          ) : (
            <View style={styles.noDataContainer}>
              <Text style={styles.noDataText}>No data found</Text>
            </View>
          )}
        </View>
      </ScrollView>

      {/* Pagination */}
      {isNavigate && (
        <View style={styles.pagination}>
          <TouchableOpacity
            style={[
              styles.paginationButton,
              page <= 1 && styles.disabledButton,
            ]}
            disabled={page <= 1}
            onPress={() => setPage(p => Math.max(1, p - 1))}
          >
            <Text style={styles.paginationButtonText}>Previous</Text>
          </TouchableOpacity>

          <Text style={styles.paginationText}>
            Page {page} of {totalPages || 1}
          </Text>

          <TouchableOpacity
            style={[
              styles.paginationButton,
              page >= totalPages && styles.disabledButton,
            ]}
            disabled={page >= totalPages}
            onPress={() => setPage(p => Math.min(totalPages, p + 1))}
          >
            <Text style={styles.paginationButtonText}>Next</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Media Modal */}
      <Modal
        visible={mediaModalVisible}
        animationType="slide"
        onRequestClose={() => setMediaModalVisible(false)}
      >
        <View style={styles.modalContainer}>
          <TouchableOpacity
            style={styles.closeButton}
            onPress={() => setMediaModalVisible(false)}
          >
            <Text style={styles.closeButtonText}>✕</Text>
          </TouchableOpacity>

          {mediaType === 'image' && (
            <Image
              source={{ uri: selectedMedia }}
              style={styles.fullMedia}
              resizeMode="contain"
            />
          )}

          {mediaType !== 'image' && (
            <View style={styles.mediaInfo}>
              <Text style={styles.mediaInfoText}>
                {mediaType.toUpperCase()}
              </Text>
              <Text style={styles.mediaUrl}>{selectedMedia}</Text>
              <Text style={styles.mediaHint}>
                This content will open in a proper viewer in production
              </Text>
            </View>
          )}
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingBottom: 30,
  },
  actionsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  searchInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 6,
    padding: 12,
    fontSize: 16,
    marginRight: 12,
  },
  exportButton: {
    padding: 12,
    backgroundColor: '#f0f0f0',
    borderRadius: 6,
  },

  tableContainer: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 4,
  },

  tableInner: {
    minWidth: '100%',
  },

  headerRow: {
    flexDirection: 'row',
    backgroundColor: '#f5f5f5',
    borderBottomWidth: 1,
    borderBottomColor: '#bbb',
  },

  headerCell: {
    padding: 12,
    minWidth: 120,
    borderRightWidth: 1,
    borderRightColor: '#ccc',
    justifyContent: 'center',
  },

  headerText: {
    fontWeight: 'bold',
    fontSize: 14,
  },

  dataRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },

  dataCell: {
    padding: 12,
    minWidth: 120,
    borderRightWidth: 1,
    borderRightColor: '#eee',
    justifyContent: 'center',
  },

  cellText: {
    fontSize: 14,
  },

  emptyText: {
    fontSize: 14,
    color: '#888',
  },

  mediaPreview: {
    width: 60,
    height: 60,
    borderRadius: 4,
  },

  documentButton: {
    padding: 8,
    backgroundColor: '#f0f0f0',
    borderRadius: 4,
    alignItems: 'center',
  },

  actionContainer: {
    flexDirection: 'row',
    gap: 8,
  },

  actionButton: {
    padding: 8,
    backgroundColor: '#007AFF',
    borderRadius: 4,
  },

  actionText: {
    color: '#fff',
    fontSize: 12,
  },

  skeletonRow: {
    flexDirection: 'row',
  },

  skeletonCell: {
    padding: 12,
    minWidth: 120,
    height: 44,
    backgroundColor: '#f0f0f0',
    margin: 2,
    borderRadius: 4,
  },

  noDataContainer: {
    padding: 20,
    alignItems: 'center',
  },

  noDataText: {
    fontSize: 16,
    color: '#888',
  },

  pagination: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 16,
    paddingHorizontal: 20,
  },

  paginationButton: {
    padding: 12,
    backgroundColor: '#007AFF',
    borderRadius: 6,
    minWidth: 80,
    alignItems: 'center',
  },

  paginationButtonText: {
    color: 'white',
    fontWeight: '600',
  },

  disabledButton: {
    backgroundColor: '#ccc',
  },

  paginationText: {
    fontSize: 14,
    fontWeight: '500',
  },

  modalContainer: {
    flex: 1,
    backgroundColor: 'white',
    padding: 20,
  },

  closeButton: {
    alignSelf: 'flex-end',
    padding: 10,
  },

  closeButtonText: {
    fontSize: 20,
    fontWeight: 'bold',
  },

  fullMedia: {
    flex: 1,
    width: '100%',
  },

  mediaInfo: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },

  mediaInfoText: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
  },

  mediaUrl: {
    fontSize: 14,
    color: '#007AFF',
    textAlign: 'center',
    marginBottom: 20,
  },

  mediaHint: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
  },
});
