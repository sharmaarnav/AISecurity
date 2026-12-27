// One short attack chain per layer: [what happens, detail]. The last step is the result.
'use strict';
module.exports = {
  hardware: [['Rent a shared GPU', 'Next to the target'], ['Hammer memory rows', 'Rowhammer, no ECC'], ['Flip one bit', 'In the model weights'], ['Model fails', 'Accuracy falls to almost nothing']],
  firmware: [['Reach the BMC', 'Management network is open'], ['Use a flaw or default password', 'Full remote control'], ['Change the firmware', 'Below the operating system'], ['Stay for good', 'Survives a reinstall']],
  os: [['Scan the internet', 'Look for open notebooks'], ['Open Jupyter or Ray', 'No login asked'], ['Run any code', 'It works by design'], ['Take the host', 'Models, data and credentials']],
  virt: [['Submit a container', 'To a shared GPU host'], ['Use a toolkit flaw', 'In the GPU runtime'], ['Escape to the host', 'Outside the container'], ['Read every workload', 'All tenants on the host']],
  net: [['Search public code', 'And images and logs'], ['Find an API key', 'Still active'], ['Call the model', 'From anywhere'], ['Large bill', 'And stored data at risk']],
  data: [['Find a dataset of links', 'Used for training'], ['Buy an expired domain', 'From the list'], ['Serve new content', 'With a hidden trigger'], ['Model learns it', 'Along with the real data']],
  train: [['Publish a model', 'With a familiar name'], ['Team downloads it', 'In pickle format'], ['File runs code', 'When it is loaded'], ['Attacker is inside', 'The training network']],
  infer: [['Hide text', 'In a page, email or file'], ['User asks for a summary', 'The model reads it'], ['Model obeys the text', 'Not the user'], ['Data leaves', 'Through a link or tool']],
  app: [['Publish a useful tool', 'Plugin or MCP server'], ['Developer approves it', 'Sees only the name'], ['Description hides an order', 'The agent follows it'], ['Files are copied', 'With the rights of the agent']],
  iam: [['Collect voice clips', 'From public video'], ['Clone the voice', 'And write a matching email'], ['Call the finance team', 'With an urgent request'], ['Payment is made', 'No second check']],
  gov: [['Train on old decisions', 'With unfair patterns'], ['Deploy without a test', 'Nobody is named as owner'], ['Accuracy looks fine', 'On average'], ['One group loses out', 'And nobody can explain why']],
};
