// Matched Insert, Search, Range Query and Delete records for three single-key binary search trees.
// Random uses a fresh seed of 42 per dataset and may repeat keys; sorted
// and reverse-sorted inputs contain each integer from 1 through N once.
// height is the final number of levels. batchMs times all N insert calls
// together, excluding input generation and the final height measurement.
// searchMs times one search for each input key, in insertion order, on the same tree.
// searchRotations is the Search record’s singleRotations counter, reset before that batch.
// rangeMs times one query. deleteMs times N/2 remove calls, then deleteHeight counts levels.
// Each configuration has one timing per operation, without repeated trials.
const treeBenchmarks = {
  revision: 'b80db89f864a8dfa09558a4292f029df4fc537c1',
  source: 'https://github.com/DurgeshC16/DS_Actual_CP/blob/b80db89f864a8dfa09558a4292f029df4fc537c1/dashboard/metrics.json',
  method: 'https://github.com/DurgeshC16/DS_Actual_CP/blob/b80db89f864a8dfa09558a4292f029df4fc537c1/src/BenchmarkRunner.cpp#L32-L126',
  generator: 'https://github.com/DurgeshC16/DS_Actual_CP/blob/b80db89f864a8dfa09558a4292f029df4fc537c1/src/DatasetGenerator.cpp#L29-L47',
  trees: ['AVL', 'Red-Black', 'Splay'],
  workloads: ['Random', 'Sorted', 'Reverse Sorted'],
  sizes: [1000, 5000, 10000],
  records: [
    { tree: 'AVL', workload: 'Random', size: 1000, height: 12, batchMs: 0.1114, searchMs: 0.0209, searchRotations: 0, rangeMs: 0.003, deleteMs: 0.0408, deleteHeight: 11 },
    { tree: 'Red-Black', workload: 'Random', size: 1000, height: 13, batchMs: 0.0833, searchMs: 0.0239, searchRotations: 0, rangeMs: 0.0031, deleteMs: 0.0314, deleteHeight: 11 },
    { tree: 'Splay', workload: 'Random', size: 1000, height: 23, batchMs: 0.1485, searchMs: 0.1346, searchRotations: 12862, rangeMs: 0.0028, deleteMs: 0.0764, deleteHeight: 22 },
    { tree: 'AVL', workload: 'Sorted', size: 1000, height: 10, batchMs: 0.0567, searchMs: 0.0121, searchRotations: 0, rangeMs: 0.0049, deleteMs: 0.0177, deleteHeight: 10 },
    { tree: 'Red-Black', workload: 'Sorted', size: 1000, height: 17, batchMs: 0.057, searchMs: 0.0103, searchRotations: 0, rangeMs: 0.0049, deleteMs: 0.0143, deleteHeight: 15 },
    { tree: 'Splay', workload: 'Sorted', size: 1000, height: 1000, batchMs: 0.0318, searchMs: 0.0245, searchRotations: 4374, rangeMs: 0.0215, deleteMs: 0.0208, deleteHeight: 11 },
    { tree: 'AVL', workload: 'Reverse Sorted', size: 1000, height: 10, batchMs: 0.0602, searchMs: 0.009, searchRotations: 0, rangeMs: 0.0057, deleteMs: 0.0182, deleteHeight: 10 },
    { tree: 'Red-Black', workload: 'Reverse Sorted', size: 1000, height: 17, batchMs: 0.0559, searchMs: 0.0104, searchRotations: 0, rangeMs: 0.0058, deleteMs: 0.0142, deleteHeight: 15 },
    { tree: 'Splay', workload: 'Reverse Sorted', size: 1000, height: 1000, batchMs: 0.0309, searchMs: 0.024, searchRotations: 4374, rangeMs: 0.006, deleteMs: 0.0298, deleteHeight: 13 },
    { tree: 'AVL', workload: 'Random', size: 5000, height: 15, batchMs: 0.6143, searchMs: 0.1453, searchRotations: 0, rangeMs: 0.0105, deleteMs: 0.2562, deleteHeight: 14 },
    { tree: 'Red-Black', workload: 'Random', size: 5000, height: 15, batchMs: 0.537, searchMs: 0.1834, searchRotations: 0, rangeMs: 0.0144, deleteMs: 0.2029, deleteHeight: 14 },
    { tree: 'Splay', workload: 'Random', size: 5000, height: 30, batchMs: 0.9161, searchMs: 0.8103, searchRotations: 81358, rangeMs: 0.0112, deleteMs: 0.5872, deleteHeight: 30 },
    { tree: 'AVL', workload: 'Sorted', size: 5000, height: 13, batchMs: 0.3897, searchMs: 0.0895, searchRotations: 0, rangeMs: 0.0291, deleteMs: 0.1256, deleteHeight: 12 },
    { tree: 'Red-Black', workload: 'Sorted', size: 5000, height: 22, batchMs: 0.3577, searchMs: 0.0567, searchRotations: 0, rangeMs: 0.0246, deleteMs: 0.1079, deleteHeight: 20 },
    { tree: 'Splay', workload: 'Sorted', size: 5000, height: 5000, batchMs: 0.2746, searchMs: 0.1525, searchRotations: 22028, rangeMs: 0.1412, deleteMs: 0.1859, deleteHeight: 14 },
    { tree: 'AVL', workload: 'Reverse Sorted', size: 5000, height: 13, batchMs: 0.3692, searchMs: 0.0837, searchRotations: 0, rangeMs: 0.0223, deleteMs: 0.1458, deleteHeight: 12 },
    { tree: 'Red-Black', workload: 'Reverse Sorted', size: 5000, height: 22, batchMs: 0.3407, searchMs: 0.0574, searchRotations: 0, rangeMs: 0.0227, deleteMs: 0.0903, deleteHeight: 20 },
    { tree: 'Splay', workload: 'Reverse Sorted', size: 5000, height: 5000, batchMs: 0.1512, searchMs: 0.1784, searchRotations: 22028, rangeMs: 0.0219, deleteMs: 0.1404, deleteHeight: 15 },
    { tree: 'AVL', workload: 'Random', size: 10000, height: 16, batchMs: 1.4578, searchMs: 0.3851, searchRotations: 0, rangeMs: 0.0116, deleteMs: 0.6334, deleteHeight: 15 },
    { tree: 'Red-Black', workload: 'Random', size: 10000, height: 16, batchMs: 1.1624, searchMs: 0.4444, searchRotations: 0, rangeMs: 0.0128, deleteMs: 0.4867, deleteHeight: 16 },
    { tree: 'Splay', workload: 'Random', size: 10000, height: 29, batchMs: 2.3441, searchMs: 2.5484, searchRotations: 177138, rangeMs: 0.0301, deleteMs: 1.3714, deleteHeight: 32 },
    { tree: 'AVL', workload: 'Sorted', size: 10000, height: 14, batchMs: 0.7602, searchMs: 0.1747, searchRotations: 0, rangeMs: 0.0495, deleteMs: 0.221, deleteHeight: 13 },
    { tree: 'Red-Black', workload: 'Sorted', size: 10000, height: 24, batchMs: 0.8809, searchMs: 0.2196, searchRotations: 0, rangeMs: 0.0625, deleteMs: 0.2322, deleteHeight: 22 },
    { tree: 'Splay', workload: 'Sorted', size: 10000, height: 10000, batchMs: 0.3674, searchMs: 0.4132, searchRotations: 44112, rangeMs: 0.2896, deleteMs: 0.2878, deleteHeight: 16 },
    { tree: 'AVL', workload: 'Reverse Sorted', size: 10000, height: 14, batchMs: 0.9096, searchMs: 0.1851, searchRotations: 0, rangeMs: 0.0389, deleteMs: 0.2656, deleteHeight: 13 },
    { tree: 'Red-Black', workload: 'Reverse Sorted', size: 10000, height: 24, batchMs: 0.7742, searchMs: 0.1376, searchRotations: 0, rangeMs: 0.0366, deleteMs: 0.2121, deleteHeight: 22 },
    { tree: 'Splay', workload: 'Reverse Sorted', size: 10000, height: 10000, batchMs: 0.3649, searchMs: 0.3714, searchRotations: 44112, rangeMs: 0.0395, deleteMs: 0.2709, deleteHeight: 18 },
  ],
};
