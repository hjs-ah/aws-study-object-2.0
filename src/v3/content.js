// v3 content. The cases come from v2's shared format. Each adds a five-question check,
// asked before and after, and a transfer question in a new situation (from v1's trap bank).
import { SCENARIOS } from '../v2/data/scenarios.js'
import { TRAPS } from '../v2/data/traps.js'

export const PASS = 80
export const STANDARD = 'SCORM 1.2'

// [question, options, index of the right one, why]
const CHECKS = {
  'web-app': [
    ['One Availability Zone fails. What keeps the web app serving customers?', ['A larger EC2 instance in the zone that failed', 'An Auto Scaling group that spans two zones', 'A Read Replica in the zone that failed', 'A second NAT Gateway in the same subnet'], 1, 'Servers in the second zone keep running, and the group replaces the ones that were lost.'],
    ['Where does the internet-facing load balancer belong?', ['In public subnets in two zones', 'In private subnets with the servers', 'In the data subnets beside the database', 'Outside the VPC, on its own'], 0, 'It needs a route to the Internet Gateway, and two zones so it survives the loss of one.'],
    ['Private servers must download updates but refuse connections from the internet. What do they need?', ['A public IP address on each server', 'A route straight to the Internet Gateway', 'A NAT Gateway in a public subnet', 'A NAT Gateway in the private subnet'], 2, 'The NAT Gateway starts outbound connections for them. It has to sit in a public subnet to reach the internet.'],
    ['The database must fail over without anyone stepping in. Which choice does that?', ['A Read Replica in another zone', 'A nightly snapshot copied to S3', 'A larger instance class', 'RDS with Multi-AZ turned on'], 3, 'Multi-AZ keeps a standby and fails over by itself. A Read Replica has to be promoted.'],
    ['What makes a subnet public?', ['A Security Group that allows port 443', 'A route table entry to an Internet Gateway', 'A load balancer placed inside it', 'The word public in its name'], 1, 'The route decides it. Without that route, even a server with a public IP cannot be reached.'],
  ],
  orders: [
    ['Two systems must each receive every order. Which design does that?', ['One queue that both systems read', 'A database table that both systems poll', 'A topic that feeds one queue per system', 'Two APIs that the customer calls in turn'], 2, 'The topic copies each order, and each system reads its own queue.'],
    ['Analytics is down for an hour. What happens to its orders?', ['They wait in its queue until it is back', 'They go to inventory to be processed twice', 'They are lost, because the topic keeps nothing', 'They block inventory until analytics is back'], 0, 'The queue holds the messages, so nothing is lost and inventory keeps working.'],
    ['Why does one shared queue fail here?', ['A queue can hold only one message at a time', 'A queue cannot start a Lambda function', 'A queue keeps messages for only one minute', 'A queue gives each message to one consumer'], 3, 'Once one system processes and deletes the message, the other never sees it.'],
    ['Why should the API reply before the order is fully processed?', ['The topic refuses requests that take longer', 'The customer gets an answer while slow work runs later', 'The queues need the reply before they accept a message', 'The workers can run only after midnight'], 1, 'Splitting the reply from the work keeps the customer from waiting on the slowest system.'],
    ['What starts each worker?', ['A new message in its own queue', 'A script that checks once an hour', 'A person who opens the dashboard', 'The other worker, when it finishes'], 0, 'The queue starts the function when a message arrives, so there is no polling script to look after.'],
  ],
  'private-servers': [
    ['S3 traffic must stay on the AWS network. What do you add?', ['A NAT Gateway in each zone', 'A public IP on each server', 'A second Internet Gateway', 'An S3 Gateway Endpoint'], 3, 'The endpoint gives the subnet a private route to S3, so requests skip the internet.'],
    ['Which piece allows outbound connections and blocks inbound ones?', ['The Internet Gateway', 'The NAT Gateway', 'The S3 bucket policy', 'The instance role'], 1, 'The NAT Gateway passes along connections the servers start. Nothing outside can start one.'],
    ['How should the servers get permission to read from S3?', ['From an IAM role attached to them', 'From access keys saved on the disk', 'From a password in the start-up script', 'From a bucket opened to the public'], 0, 'A role supplies temporary credentials that rotate by themselves.'],
    ['The endpoint exists, but S3 requests still leave through the NAT Gateway. What was missed?', ['Turning on versioning for the bucket', 'Restarting the Internet Gateway', 'Adding the endpoint to the subnet route table', 'Giving each server a public IP'], 2, 'A Gateway Endpoint works through routing, so the private route table has to point to it.'],
    ['Why is a public IP on each server a poor way to get updates?', ['Public IPs cannot reach the internet', 'It can expose the servers to inbound traffic', 'It stops the servers from reaching S3', 'AWS allows one public IP for each account'], 1, 'A public IP goes with a route to the Internet Gateway, which works in both directions.'],
  ],
}
const TRANSFER = { 'web-app': 'db-trap-2', orders: 'msg-trap-5', 'private-servers': 'iam-trap-8' }
const allTraps = Object.values(TRAPS).flat()

// Unsplash photo ids (free Unsplash License)
export const HERO_PHOTO = 'photo-1451187580459-43490279c0fa'
const PHOTOS = {
  'web-app': 'photo-1558494949-ef010cbdcc31',
  orders: 'photo-1586528116311-ad8dd3c8310d',
  'private-servers': 'photo-1614064641938-3bbee52942c7',
}

export const PATH = [
  ['Check', 'Five questions show where you stand.'],
  ['Learn', 'See the design come together, part by part.'],
  ['Practice', 'Build it yourself, then use flash cards.'],
  ['Prove', `Score ${PASS}% on the final check to pass.`],
  ['Apply', 'Use the same thinking on a new problem.'],
]

export const CASES = SCENARIOS.filter((s) => CHECKS[s.id]).map((s) => ({
  ...s,
  photo: PHOTOS[s.id],
  check: CHECKS[s.id].map(([q, options, answer, why]) => ({ q, options, answer, why })),
  transfer: allTraps.find((t) => t.id === TRANSFER[s.id]),
}))

export const SURVEY = [
  'The case felt like work I could really be given.',
  'The feedback told me why, not only whether I was right.',
  'I could explain this design to a colleague.',
]
export const SCALE = ['Strongly disagree', 'Disagree', 'Not sure', 'Agree', 'Strongly agree']

export const STEPS = [
  ['before', 'Before check'],
  ['walk', 'Walkthrough'],
  ['build', 'Build it'],
  ['cards', 'Flash cards'],
  ['after', 'After check'],
  ['transfer', 'New situation'],
  ['survey', 'Survey'],
  ['results', 'Results'],
]
