export const names=['System Overview','ECG Electrodes','Wearable Transmitter','Radio Transmission','Receiving Antenna','Telemetry Receiver','Central Monitoring Station','Bedside Monitor','Hospital Network']
export const explanations=[
 'Select a component in the hospital to explore its role in continuous ECG monitoring.',
 'ECG electrodes detect electrical potential differences at the body surface produced by the electrical activity of the heart. These signals are collected and delivered to the transmitter for processing.',
 'Follow the small voltage differences from the electrode connector through the analog front end, digital encoder and radio.',
 'ECG telemetry uses radio transmission to transfer ECG information from a mobile patient to a remote receiving system, allowing continuous monitoring while the patient moves freely.',
 'Receiving antennas capture the transmitted radio signals. The receiver recovers and decodes the ECG information and forwards it to the central monitoring station.',
 'Receiving antennas capture the transmitted radio signals. The receiver recovers and decodes the ECG information and forwards it to the central monitoring station.',
 'The central station receives, displays, analyzes, and stores ECG signals from multiple patients, allowing healthcare professionals to monitor many patients from one location.',
 'A bedside monitor measures and displays the ECG locally. The network sends the same patient’s samples to the central station for simultaneous viewing.',
 'The hospital network connects bedside monitors to the central station, allowing patient information to be viewed locally and centrally.'
]
export const notes=[
 'Start with the walking patient. Ask how the nurse can see the ECG even when the patient leaves the bedside. Select a glowing point or follow one heartbeat.',
 'A lead measures the voltage difference between electrode sites. Point to the P wave, QRS and T wave in order. These are electrical events, which precede the associated mechanical response.',
 'The body signal is small. Trace it through the input, amplifier and encoder. Show that gain changes the height of the trace while the spacing between beats stays the same.',
 'The radio varies a carrier to represent bits. The green trace is the information we want. The faster blue oscillation represents the carrier on a greatly slowed time scale.',
 'The antenna converts an incoming electromagnetic field into a small RF voltage. The receiver still needs to extract the data from that voltage.',
 'The receiver demodulates the radio signal, recovers the bits and decodes samples. Compare a source peak with its delayed copy on the recovered trace.',
 'Each panel belongs to a different simulated patient. Open any bed to show how a station detects beats, indicates an alarm, stores a strip and prints a record.',
 'Select a bed. Watch the same peak appear on the bedside display and the matching central channel. This patient stays connected to a local monitor.',
 'Trace the solid network route and the dashed radio route. In this example the wearable uses a radio link. Bedside monitors forward samples through the hospital network.'
]
export const stages=[
 ['Cardiac activation','An electrical impulse spreads through the heart, changing the electric field at the body surface.'],
 ['ECG electrodes','Skin electrodes pick up potentials. A lead measures the difference between two recording sites.'],
 ['Wearable transmitter','Lead wires carry the weak ECG to the patient’s portable transmitter.'],
 ['Amplification','The amplifier raises the signal amplitude while preserving beat timing and shape.'],
 ['Digital encoding','The encoder represents sampled voltages as bits and groups them into packets.'],
 ['Radio transmission','A modulated radio carrier conveys the encoded measurements through the air.'],
 ['Receiving antenna','The arriving radio field induces a small electrical signal in the receiving antenna.'],
 ['Receiver and decoding','The receiver recovers the bits and reconstructs the sequence of ECG samples.'],
 ['Central monitoring','The station routes this patient’s ECG to the matching bed display.'],
 ['Beat analysis','R peaks mark successive ventricular activations. Their spacing gives an instantaneous rate.'],
 ['Display and storage','The station displays the trace and stores time-stamped samples for later review.']
]
