/**
 * AI Misconception Diagnostic Engine
 * Analyzes why a student got confused or chose the wrong approach,
 * and provides deep conceptual clarity and step-by-step explanations.
 */

async function diagnoseConfusion(question, studentAnswer) {
  const cleanStudent = (studentAnswer || '').trim();
  const cleanCorrect = (question.correct_answer || '').trim();

  // If question type is MCQ, exact match check
  if (question.type === 'mcq') {
    const isExact = cleanStudent.toLowerCase() === cleanCorrect.toLowerCase();
    if (isExact) {
      return {
        isCorrect: true,
        score: 100,
        whyConfused: 'Great job! You avoided the common conceptual traps and directly identified the core principle.',
        coreConcept: question.core_concept || 'Correct understanding applied.',
        correctSolution: question.correct_answer
      };
    }

    // Diagnostic evaluation of the misconception
    let diagnosis = `You selected "${cleanStudent}". `;
    if (question.misconception_key) {
      diagnosis += `${question.misconception_key} `;
    } else {
      diagnosis += `This choice fails because it does not satisfy the requirements of ${question.title}. `;
    }

    return {
      isCorrect: false,
      score: 0,
      whyConfused: diagnosis,
      coreConcept: question.core_concept || 'Review the core fundamentals of this topic.',
      correctSolution: question.correct_answer
    };
  }

  // If question type is short answer or code challenge
  if (question.type === 'short_answer' || question.type === 'code') {
    // If student answer is empty
    if (!cleanStudent || cleanStudent.length < 3) {
      return {
        isCorrect: false,
        score: 0,
        whyConfused: 'Incomplete or empty submission. When faced with this problem, students often freeze because the problem statement seems open-ended.',
        coreConcept: question.core_concept || 'Ensure you express the main algorithmic or architectural principle.',
        correctSolution: question.correct_answer
      };
    }

    // Heuristic keyword matching based on correct answer words
    const correctKeywords = cleanCorrect.toLowerCase().split(/\W+/).filter(w => w.length > 3);
    const studentWords = cleanStudent.toLowerCase().split(/\W+/);
    const matchedCount = correctKeywords.filter(k => studentWords.includes(k)).length;
    const matchRatio = correctKeywords.length > 0 ? matchedCount / correctKeywords.length : 0;

    if (matchRatio >= 0.4 || cleanStudent.toLowerCase().includes(cleanCorrect.toLowerCase().slice(0, 15))) {
      return {
        isCorrect: true,
        score: matchRatio >= 0.7 ? 100 : 85,
        whyConfused: 'You accurately captured the core intuition! ' + (question.misconception_key ? `Be sure not to confuse it with related concepts: ${question.misconception_key}` : ''),
        coreConcept: question.core_concept || 'Sound reasoning demonstrated.',
        correctSolution: question.correct_answer
      };
    }

    // Partial or flawed short answer
    return {
      isCorrect: false,
      score: matchRatio > 0.1 ? 40 : 0,
      whyConfused: `Your explanation missed the primary mechanism. ${question.misconception_key || 'You may have focused on high-level symptoms rather than the root cause.'}`,
      coreConcept: question.core_concept || 'Review how this mechanism behaves internally.',
      correctSolution: question.correct_answer
    };
  }

  // Fallback
  return {
    isCorrect: false,
    score: 0,
    whyConfused: question.misconception_key || 'The submitted answer does not match the expected solution.',
    coreConcept: question.core_concept || 'Fundamental CS principle.',
    correctSolution: question.correct_answer
  };
}

/**
 * AI Question Generator Studio Helper
 */
async function generateAIQuestion(topic, type = 'mcq') {
  const timestamp = Date.now();
  const templates = {
    'Operating Systems': {
      title: 'Virtual Memory & Page Invalidation',
      prompt: 'When a page is swapped out to disk, which bit in the Page Table Entry (PTE) is cleared to trigger a Page Fault on next access?',
      options: [
        'The Valid/Present Bit (set to 0)',
        'The Dirty/Modified Bit (set to 0)',
        'The Read/Write Permission Bit',
        'The Reference Bit'
      ],
      correct_answer: 'The Valid/Present Bit (set to 0)',
      misconception_key: 'Students confuse the Dirty Bit (which tracks if page was written to) with the Valid/Present bit (which tells hardware MMU whether the page is currently resident in physical RAM).',
      core_concept: 'The MMU checks the Present bit during virtual address translation. If it is 0, the CPU triggers a Page Fault trap (Interrupt 14 on x86).'
    },
    'Computer Networks': {
      title: 'BGP Path Vector Routing',
      prompt: 'What loop prevention mechanism does the Border Gateway Protocol (BGP) use across Autonomous Systems?',
      options: [
        'Each router inspects the AS-PATH attribute and drops packets containing its own AS number',
        'Split Horizon with Poison Reverse',
        'Dijkstra link state flooding',
        'Counting hops up to infinity at 16'
      ],
      correct_answer: 'Each router inspects the AS-PATH attribute and drops packets containing its own AS number',
      misconception_key: 'Students confuse Distance Vector protocols like RIP (which uses Split Horizon and max hop 15) with BGP (which is a Path Vector protocol tracking entire Autonomous System sequences).',
      core_concept: 'BGP records every Autonomous System (AS) a routing advertisement traversed in the AS_PATH list. If an AS sees its own number in the list, a cycle exists and the route is discarded.'
    },
    'Data Structures & Algorithms': {
      title: 'LRU Cache Design',
      prompt: 'Which combination of data structures achieves both O(1) get and O(1) put operations in a Least Recently Used (LRU) Cache?',
      options: [
        'A Hash Map paired with a Doubly Linked List',
        'A Binary Search Tree paired with an Array',
        'A Min-Heap paired with a Queue',
        'A Trie paired with a Circular Buffer'
      ],
      correct_answer: 'A Hash Map paired with a Doubly Linked List',
      misconception_key: 'Students think a Heap or Queue alone can do it, forgetting that finding and removing an arbitrary element in a queue or heap is O(N), not O(1).',
      core_concept: 'The Hash Map provides O(1) node lookup by key, and the Doubly Linked List allows O(1) removal and splicing of nodes to the head/tail without shifting elements.'
    },
    'Software Engineering': {
      title: 'SOLID Dependency Inversion & Decoupling',
      prompt: 'Why should high-level business logic depend on abstract interfaces rather than concrete database driver classes?',
      options: [
        'To reduce coupling so persistence engines can be swapped or mocked cleanly during testing',
        'Because interfaces compile into faster machine instructions',
        'To prevent classes from having constructors',
        'Because SQL queries cannot run inside concrete classes'
      ],
      correct_answer: 'To reduce coupling so persistence engines can be swapped or mocked cleanly during testing',
      misconception_key: 'Students often think Dependency Inversion only adds extra boilerplate files, missing how it isolates business rules from fragile infrastructure changes.',
      core_concept: 'High cohesion with low coupling (via abstractions) keeps core domain logic testable and resilient to external library changes.'
    },
    'Web Programming': {
      title: 'DOM Event Bubbling vs Capturing',
      prompt: 'By default in `element.addEventListener("click", handler)`, during which propagation phase does the event listener execute?',
      options: [
        'The Bubbling Phase (from target element upward to window)',
        'The Capturing Phase only (from window down to target)',
        'Before HTML parsing finishes',
        'Only inside Web Workers'
      ],
      correct_answer: 'The Bubbling Phase (from target element upward to window)',
      misconception_key: 'Students forget the third boolean parameter (`useCapture`, defaulting to `false`) and confuse upward bubbling with top-down capturing.',
      core_concept: 'DOM events travel down in Capture, hit the Target, and bubble back up unless `stopPropagation()` is called.'
    },
    'Data Analytics': {
      title: 'Overfitting vs Generalization',
      prompt: 'A predictive model scores 99.5% accuracy on training data but drops to 61% on unseen validation data. What occurred?',
      options: [
        'Overfitting — the model memorized training noise instead of underlying patterns',
        'Underfitting — the model has too little capacity',
        'SQL index fragmentation',
        'Data warehouse cold start'
      ],
      correct_answer: 'Overfitting — the model memorized training noise instead of underlying patterns',
      misconception_key: 'Students often celebrate high training accuracy without comparing against held-out validation metrics, missing variance/overfitting.',
      core_concept: 'Always evaluate generalization on unseen validation/test splits and apply regularization, cross-validation, or pruning when train-test gap widens.'
    },
    'Cryptography & Network Security': {
      title: 'HMAC Message Authentication',
      prompt: 'Why does an HMAC (`HMAC-SHA256`) verify message integrity and authenticity better than appending a plain `SHA256(message)` checksum?',
      options: [
        'HMAC mixes a shared secret key into the hash, preventing attackers from forging a valid digest after altering the payload',
        'Plain SHA-256 produces lowercase hex only',
        'HMAC automatically compresses the payload before transmission',
        'SHA-256 cannot hash strings longer than 64 bytes'
      ],
      correct_answer: 'HMAC mixes a shared secret key into the hash, preventing attackers from forging a valid digest after altering the payload',
      misconception_key: 'Students think sending an unkeyed SHA-256 hash prevents tampering; an attacker in transit can modify the message AND recompute the public SHA-256 hash.',
      core_concept: 'Integrity against active attackers requires a secret key (MAC/HMAC) so only parties possessing the key can compute or verify the authentication tag.'
    },
    'Computer Organization & Architecture': {
      title: 'Cache Write-Through vs Write-Back',
      prompt: 'In CPU cache design, what is the primary advantage of a Write-Back policy over Write-Through?',
      options: [
        'Writes update only the fast cache and mark a dirty bit, reducing slow main RAM bus traffic until eviction',
        'Write-Back completely eliminates cache misses',
        'Write-Through never updates RAM',
        'Write-Back removes the need for an ALU'
      ],
      correct_answer: 'Writes update only the fast cache and mark a dirty bit, reducing slow main RAM bus traffic until eviction',
      misconception_key: 'Students assume Write-Back is strictly simpler; in fact, Write-Through keeps RAM always coherent while Write-Back trades extra dirty-bit/coherency logic for much higher write throughput.',
      core_concept: 'Write-Back batches repeated writes to the same cache line inside SRAM and flushes to DRAM only on line replacement.'
    },
    'Programming in C & Python': {
      title: 'Python List Comprehension vs Generator',
      prompt: 'Why is `(x * x for x in range(10_000_000))` far more memory-efficient in Python than `[x * x for x in range(10_000_000)]`?',
      options: [
        'A generator expression yields one item lazily at a time in O(1) memory, whereas a list comprehension materializes all 10 million integers in RAM',
        'Generators run in compiled C assembly automatically',
        'List comprehensions cannot hold integers',
        'Generators skip odd numbers automatically'
      ],
      correct_answer: 'A generator expression yields one item lazily at a time in O(1) memory, whereas a list comprehension materializes all 10 million integers in RAM',
      misconception_key: 'Students often overlook parentheses `()` vs brackets `[]` when processing huge streams, accidentally allocating gigabytes of eager list memory.',
      core_concept: 'Generators implement lazy iterator evaluation, producing values on demand without buffering the entire sequence in memory.'
    }
  };

  const defaultTemplate = templates[topic] || {
    title: `${topic} Architectural Question`,
    prompt: `Analyze the core tradeoff when optimizing latency versus throughput in ${topic}.`,
    options: [
      'Batching increases throughput at the cost of higher per-request latency',
      'Lower latency always guarantees maximum bandwidth utilization',
      'Asynchronous queues eliminate all latency overhead',
      'Hardware concurrency doubles memory bandwidth unconditionally'
    ],
    correct_answer: 'Batching increases throughput at the cost of higher per-request latency',
    misconception_key: 'Students often assume latency and throughput can be maximized simultaneously without structural tradeoffs like buffer batching overhead.',
    core_concept: 'Amortizing fixed processing costs across batches increases aggregate throughput, but individual items must wait for buffer fill, raising latency.'
  };

  return {
    id: `ai-gen-${timestamp}`,
    topic,
    type,
    ...defaultTemplate
  };
}

module.exports = {
  diagnoseConfusion,
  generateAIQuestion
};
