import { betaClient } from '@/lib/graphql/beta-client';
import { gql } from 'graphql-request';

const GET_EVENTS = gql`
  query GetEvents(
    $eventType: String
    $sender: SuiAddress
    $first: Int
    $after: String
  ) {
    events(
      filter: {
        eventType: $eventType
        sender: $sender
      }
      first: $first
      after: $after
    ) {
      pageInfo {
        hasNextPage
        endCursor
      }
      nodes {
        sender {
          address
        }
        timestamp
        sendingModule {
          package {
            address
          }
          name
        }
        type {
          repr
        }
        json
        bcs
      }
    }
  }
`;

export class EventListener {
  private handlers = new Map<string, Function[]>();
  private pollingInterval: NodeJS.Timeout | null = null;

  on(eventType: string, handler: (event: any) => void) {
    if (!this.handlers.has(eventType)) {
      this.handlers.set(eventType, []);
    }
    this.handlers.get(eventType)!.push(handler);
  }

  off(eventType: string, handler: Function) {
    const handlers = this.handlers.get(eventType);
    if (handlers) {
      const index = handlers.indexOf(handler);
      if (index > -1) {
        handlers.splice(index, 1);
      }
    }
  }

  async processEvents(filter: any, limit: number = 100) {
    const result = await betaClient.query<any>(GET_EVENTS, {
      ...filter,
      first: limit
    });
    
    const events = result.events?.nodes || [];
    
    for (const event of events) {
      const eventType = event.type.repr;
      const handlers = this.handlers.get(eventType) || [];
      
      for (const handler of handlers) {
        try {
          await handler({
            type: eventType,
            data: event.json,
            sender: event.sender?.address,
            module: event.sendingModule,
            timestamp: event.timestamp,
            bcs: event.bcs
          });
        } catch (error) {
          console.error(`Handler error for ${eventType}:`, error);
        }
      }
    }
    
    return events.length;
  }

  startPolling(eventType: string, intervalMs: number = 5000) {
    if (this.pollingInterval) {
      clearInterval(this.pollingInterval);
    }

    const poll = async () => {
      try {
        await this.processEvents({ eventType });
      } catch (error) {
        console.error('Polling error:', error);
      }
    };

    poll(); // 立即执行一次
    this.pollingInterval = setInterval(poll, intervalMs);
  }

  stopPolling() {
    if (this.pollingInterval) {
      clearInterval(this.pollingInterval);
      this.pollingInterval = null;
    }
  }
}

export const eventListener = new EventListener();