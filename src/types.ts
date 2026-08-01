export type ProtocolType = 'TCP' | 'UDP' | 'IPv4' | 'IPv6' | 'QUIC';

export type PacketStatus =
  | 'queued'
  | 'in-transit'
  | 'delayed'
  | 'lost'
  | 'retransmitting'
  | 'delivered'
  | 'reassembled';

export type NodeType =
  | 'source'
  | 'router'
  | 'firewall'
  | 'switch'
  | 'destination';

export interface NetworkNode {
  id: string;
  label: string;
  sublabel: string;
  type: NodeType;
  ip: string;
  x: number; // percentage 0-100 or canvas px
  y: number; // percentage 0-100 or canvas px
  queueCount: number;
  maxQueue: number;
  cpuLoad: number; // 0 - 100
  droppedCount: number;
  processedCount: number;
  status: 'online' | 'busy' | 'congested' | 'offline';
  iconName: string;
}

export interface NetworkConnection {
  id: string;
  fromNodeId: string;
  toNodeId: string;
  latencyMs: number;
  bandwidthMbps: number;
  lossRate: number; // 0 - 1
  label?: string;
}

export interface PacketHeader {
  version: string;
  ttl: number;
  protocol: ProtocolType;
  sourceIp: string;
  destIp: string;
  sourcePort: number;
  destPort: number;
  sequenceNum: number;
  ackNum: number;
  flags: {
    syn: boolean;
    ack: boolean;
    fin: boolean;
    rst: boolean;
    psh: boolean;
  };
  checksum: string;
}

export interface Packet {
  id: number;
  label: string;
  color: string;
  sizeBytes: number;
  sequenceNum: number;
  totalPackets: number;
  priority: 'low' | 'normal' | 'high' | 'qos';
  header: PacketHeader;
  status: PacketStatus;
  
  // Simulation trajectory
  currentConnectionIndex: number;
  progressOnConnection: number; // 0 to 1
  currentNodeId: string;
  targetNodeId: string;
  
  // Delays & retries
  baseDelayMs: number;
  currentDelayMs: number;
  retryCount: number;
  maxRetries: number;
  
  // Telemetry
  createdAt: number;
  dispatchedAt?: number;
  deliveredAt?: number;
  hopCount: number;
  routeHistory: string[]; // list of node IDs visited
  
  // Visual explosion / particle effect trigger
  isExploding?: boolean;
  explosionProgress?: number;
  payloadChunk: string; // ASCII / Byte preview
}

export interface SimulationConfig {
  packetCount: number;
  packetSizeBytes: number;
  protocol: ProtocolType;
  lossPercentage: number; // 0 to 50%
  baseLatencyMs: number; // hop delay
  jitterMs: number;
  speedMultiplier: number; // 0.25 to 5.0
  autoRetransmit: boolean;
  enableCongestion: boolean;
  routerQueueCapacity: number;
  isPaused: boolean;
}

export interface NetworkStats {
  packetsSent: number;
  packetsDelivered: number;
  packetsLost: number;
  retransmissions: number;
  avgDelayMs: number;
  throughputKbps: number;
  bandwidthUsagePercent: number;
  completionPercent: number;
  activePackets: number;
  timeElapsedSeconds: number;
}

export interface LogEvent {
  id: string;
  timestamp: string;
  packetId?: number;
  nodeId?: string;
  type: 'INFO' | 'WARN' | 'ERROR' | 'SUCCESS' | 'RETRY';
  message: string;
  protocol: ProtocolType;
}

export interface ReassemblyBufferItem {
  packetId: number;
  sequenceNum: number;
  chunkIndex: number;
  totalChunks: number;
  payload: string;
  color: string;
  arrivedAt: number;
}
