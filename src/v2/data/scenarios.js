// Architecture scenarios. This is the shared format v3 will reuse.
//   zones   bands on the canvas, top to bottom
//   parts   zone + why = required. no zone + whyNot = a part that does not belong
//   links   connections the design needs, in either direction, each with a reason
export const SCENARIOS = [
  {
    id: 'web-app',
    title: 'Web app that survives a zone failure',
    brief: 'Customers use a web app over HTTPS. It has to keep running if one Availability Zone fails.',
    needs: [
      'Customers reach the app from the internet',
      'Nobody on the internet can reach the servers or the database directly',
      'Servers can download updates',
      'The database fails over by itself',
    ],
    zones: [
      { id: 'edge', name: 'Internet edge' },
      { id: 'public', name: 'Public subnets, two zones' },
      { id: 'private', name: 'Private app subnets, two zones' },
      { id: 'data', name: 'Private data subnets, two zones' },
    ],
    parts: [
      { id: 'igw', name: 'Internet Gateway', icon: 'Globe', zone: 'edge', why: 'It is the only door between the VPC and the internet. Public subnets route to it.' },
      { id: 'alb', name: 'Load Balancer (ALB)', icon: 'Split', zone: 'public', why: 'Customers connect to it, and it sends traffic only to healthy servers in either zone. It needs a public subnet to be reachable.' },
      { id: 'one', name: 'One large EC2', icon: 'Server', whyNot: 'A single server fails with its zone, however large it is. Use an Auto Scaling group across two zones.' },
      { id: 'nat', name: 'NAT Gateway', icon: 'ArrowUpRight', zone: 'public', why: 'It lets private servers start outbound connections and blocks inbound ones. It needs a public subnet because it uses the Internet Gateway.' },
      { id: 'asg', name: 'Auto Scaling group', icon: 'Layers', zone: 'private', why: 'It keeps servers running in two zones and replaces failed ones. Private subnets keep them off the internet.' },
      { id: 'replica', name: 'Read Replica', icon: 'Copy', whyNot: 'A Read Replica scales reads. Someone has to promote it by hand, so it does not give automatic failover.' },
      { id: 'rds', name: 'RDS Multi-AZ', icon: 'Database', zone: 'data', why: 'It keeps a standby in the second zone and fails over by itself.' },
    ],
    links: [
      ['igw', 'alb', 'Customer traffic enters through the Internet Gateway and reaches the load balancer.'],
      ['alb', 'asg', 'The load balancer forwards requests to the private servers.'],
      ['asg', 'rds', 'The servers read and write data.'],
      ['asg', 'nat', 'Servers send update requests out through the NAT Gateway.'],
      ['nat', 'igw', 'The NAT Gateway reaches the internet through the Internet Gateway.'],
    ],
  },
  {
    id: 'orders',
    title: 'One order, two teams',
    brief: 'Each new order must reach the inventory system and the analytics system. If one of them is down, the other keeps working and no order is lost.',
    needs: [
      'The customer gets a reply right away',
      'Both systems receive every order',
      'Each system works at its own pace',
      'Orders wait safely while a system is down',
    ],
    zones: [
      { id: 'entry', name: 'Entry' },
      { id: 'publish', name: 'Publish' },
      { id: 'hold', name: 'Hold' },
      { id: 'work', name: 'Work' },
    ],
    parts: [
      { id: 'api', name: 'API Gateway', icon: 'DoorOpen', zone: 'entry', why: 'It accepts the order and replies at once, before the slow work starts.' },
      { id: 'shared', name: 'One shared queue', icon: 'Inbox', whyNot: 'A queue gives each message to one consumer. The second system would never see an order the first one took.' },
      { id: 'sns', name: 'SNS topic', icon: 'Megaphone', zone: 'publish', why: 'It copies each order to every subscriber, so the sender does not need to know who listens.' },
      { id: 'qi', name: 'Inventory queue', icon: 'Inbox', zone: 'hold', why: 'It holds inventory orders until the inventory worker is ready.' },
      { id: 'cron', name: 'Hourly script on EC2', icon: 'Clock', whyNot: 'Polling adds up to an hour of delay and a server to look after. The queues already start the workers.' },
      { id: 'qa', name: 'Analytics queue', icon: 'Inbox', zone: 'hold', why: 'It holds analytics orders separately, so a slow report never delays inventory.' },
      { id: 'li', name: 'Inventory worker', icon: 'Zap', zone: 'work', why: 'A Lambda function that runs when an inventory order arrives.' },
      { id: 'la', name: 'Analytics worker', icon: 'Zap', zone: 'work', why: 'A Lambda function that runs when an analytics order arrives.' },
    ],
    links: [
      ['api', 'sns', 'The API publishes each order once.'],
      ['sns', 'qi', 'Inventory gets its own copy.'],
      ['sns', 'qa', 'Analytics gets its own copy.'],
      ['qi', 'li', 'The inventory queue starts the inventory worker.'],
      ['qa', 'la', 'The analytics queue starts the analytics worker.'],
    ],
  },
  {
    id: 'private-servers',
    title: 'Private servers with safe exits',
    brief: 'Servers in a private subnet need software updates from the internet and files from S3. S3 traffic must stay on the AWS network.',
    needs: [
      'No inbound connections from the internet',
      'Outbound access for updates',
      'S3 traffic never crosses the internet',
      'No long-term credentials on the servers',
    ],
    zones: [
      { id: 'outside', name: 'Outside the VPC' },
      { id: 'boundary', name: 'VPC edge and routing' },
      { id: 'public', name: 'Public subnet' },
      { id: 'private', name: 'Private subnet' },
    ],
    parts: [
      { id: 's3', name: 'S3 bucket', icon: 'Archive', zone: 'outside', why: 'S3 is a regional service. It does not live inside your VPC.' },
      { id: 'eip', name: 'Public IP per server', icon: 'MapPin', whyNot: 'A public IP goes with a route to the Internet Gateway, which opens the servers to inbound traffic. The NAT Gateway handles outbound access.' },
      { id: 'igw', name: 'Internet Gateway', icon: 'Globe', zone: 'boundary', why: 'The NAT Gateway needs it to reach the internet.' },
      { id: 'vpce', name: 'S3 Gateway Endpoint', icon: 'Route', zone: 'boundary', why: 'It adds a private route to S3, so those requests skip the NAT Gateway and the internet.' },
      { id: 'nat', name: 'NAT Gateway', icon: 'ArrowUpRight', zone: 'public', why: 'It allows outbound connections only, and it needs a public subnet.' },
      { id: 'keys', name: 'Access keys on disk', icon: 'KeyRound', whyNot: 'Stored keys are long-term credentials that can leak. An IAM role gives the servers temporary ones.' },
      { id: 'ec2', name: 'EC2 with an IAM role', icon: 'Server', zone: 'private', why: 'The private subnet blocks inbound traffic, and the role supplies temporary credentials.' },
    ],
    links: [
      ['ec2', 'nat', 'Update requests leave through the NAT Gateway.'],
      ['nat', 'igw', 'The NAT Gateway reaches the internet through the Internet Gateway.'],
      ['ec2', 'vpce', 'S3 requests take the private route.'],
      ['vpce', 's3', 'The endpoint connects to S3 on the AWS network.'],
    ],
  },
]
