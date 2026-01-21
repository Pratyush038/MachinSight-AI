import torch
import numpy as np
import copy
import argparse
import random
import os
import json
import sys
from pathlib import Path
from torch.utils.data import DataLoader, TensorDataset
from data_utils import get_dataset, split_non_iid, get_client_loaders, get_test_loader
from models import get_model
from client import Client
from server import Server

# Add backend path for industrial data generation
backend_path = Path(__file__).parent.parent / "backend" / "FL_based_IndustrialMaintenance"
if backend_path.exists():
    sys.path.insert(0, str(backend_path))

def set_seed(seed):
    torch.manual_seed(seed)
    np.random.seed(seed)
    random.seed(seed)
    if torch.cuda.is_available():
        torch.cuda.manual_seed(seed)


def load_industrial_data(num_clients=10, seq_length=100, num_channels=14, 
                         heterogeneity_mode="uniform", seed=42):
    """Load industrial maintenance data with pump/motor sensor readings.
    
    This uses your existing data generation module that simulates:
    - Motor currents (Phase A, B, C)
    - Motor voltage
    - Pump discharge pressure
    - Vibration sensors (X, Y, Z axes)
    - Flow rate
    - Temperatures (bearing, stator, ambient)
    - Shaft RPM
    - And more...
    
    Args:
        num_clients: Number of clients for federated learning
        seq_length: Time series sequence length
        num_channels: Number of sensor channels (14 = full sensor suite)
        heterogeneity_mode: "uniform" (IID), "non_iid_mild", or "non_iid_hard"
        seed: Random seed for reproducibility
        
    Returns:
        train_dataset: PyTorch TensorDataset with industrial sensor data
        test_dataset: PyTorch TensorDataset for testing
        client_data: List of (X, y) tuples for each client (if using non-IID modes)
    """
    print(f"\n{'='*70}")
    print("🏭 LOADING INDUSTRIAL EQUIPMENT DATA (Pumps & Motors)")
    print(f"{'='*70}")
    print(f"Configuration:")
    print(f"  • Sensor channels: {num_channels}")
    print(f"  • Sequence length: {seq_length}")
    print(f"  • Heterogeneity: {heterogeneity_mode}")
    print(f"  • Clients: {num_clients}")
    print(f"\nSensor Suite:")
    print(f"  • Motor currents (3-phase)")
    print(f"  • Motor voltage (RMS)")
    print(f"  • Pump discharge pressure")
    print(f"  • Vibration (X, Y, Z + envelope)")
    print(f"  • Flow rate, temperatures, shaft RPM")
    print(f"{'='*70}\n")
    
    try:
        # Import your existing industrial data generation
        from experiments.federated_matrix import create_synthetic_data, partition_data_for_clients
        from src.data.non_iid_generator import generate_non_iid_hard_data, generate_non_iid_mild_data
        
        # Generate base dataset or use heterogeneous partitions
        if heterogeneity_mode == "non_iid_hard":
            print("Generating NON-IID HARD data (extreme heterogeneity)...")
            client_partitions = generate_non_iid_hard_data(
                num_clients=num_clients,
                seq_length=seq_length,
                num_channels=num_channels,
                task="rul",
                seed=seed
            )
            # Combine for train/test split
            all_X = np.concatenate([X for X, _ in client_partitions], axis=0)
            all_y = np.concatenate([y for _, y in client_partitions], axis=0)
            
        elif heterogeneity_mode == "non_iid_mild":
            print("Generating NON-IID MILD data (moderate heterogeneity)...")
            client_partitions = generate_non_iid_mild_data(
                num_clients=num_clients,
                seq_length=seq_length,
                num_channels=num_channels,
                task="rul",
                seed=seed
            )
            # Combine for train/test split
            all_X = np.concatenate([X for X, _ in client_partitions], axis=0)
            all_y = np.concatenate([y for _, y in client_partitions], axis=0)
            
        else:  # uniform (IID)
            print("Generating CLEAN/IID data (uniform partitioning)...")
            all_X, all_y = create_synthetic_data(
                num_samples=1500,
                seq_length=seq_length,
                num_channels=num_channels,
                task="rul",
                seed=seed
            )
            # Partition uniformly for clients
            client_partitions = partition_data_for_clients(
                all_X, all_y,
                num_clients=num_clients,
                heterogeneity_mode="uniform",
                seed=seed
            )
        
        # Print statistics
        print("\n📊 Data Distribution:")
        for i, (X_c, y_c) in enumerate(client_partitions):
            print(f"  Client {i}: {len(X_c):4d} samples | "
                  f"RUL range: [{y_c.min():5.1f}, {y_c.max():5.1f}] | "
                  f"mean: {y_c.mean():5.1f}")
        
        # Create train/test split (80/20)
        split_idx = int(0.8 * len(all_X))
        X_train, X_test = all_X[:split_idx], all_X[split_idx:]
        y_train, y_test = all_y[:split_idx], all_y[split_idx:]
        
        # Convert to PyTorch tensors
        X_train_tensor = torch.FloatTensor(X_train)
        y_train_tensor = torch.FloatTensor(y_train)
        X_test_tensor = torch.FloatTensor(X_test)
        y_test_tensor = torch.FloatTensor(y_test)
        
        # Create datasets
        train_dataset = TensorDataset(X_train_tensor, y_train_tensor)
        test_dataset = TensorDataset(X_test_tensor, y_test_tensor)
        
        # Add targets attribute for compatibility
        train_dataset.targets = y_train_tensor.tolist()
        test_dataset.targets = y_test_tensor.tolist()
        
        print(f"\n✅ Industrial data loaded successfully!")
        print(f"  Train: {len(train_dataset)} samples")
        print(f"  Test:  {len(test_dataset)} samples")
        print(f"  Input shape: ({seq_length}, {num_channels})")
        print(f"  Task: RUL prediction (regression)\n")
        
        return train_dataset, test_dataset, client_partitions
        
    except ImportError as e:
        print(f"⚠️  Could not load industrial data module: {e}")
        print(f"   Falling back to standard datasets...")
        return None, None, None

def main(args):
    device = torch.device("cuda" if torch.cuda.is_available() and args.use_cuda else "cpu")
    print(f"Using device: {device}")
    
    set_seed(args.seed)
    
    # 1. Load Data
    print(f"Loading {args.dataset} data...")
    
    # Try to use industrial equipment data if requested
    if args.dataset == 'industrial' or args.dataset == 'pumps_motors':
        train_dataset, test_dataset, client_partitions = load_industrial_data(
            num_clients=args.num_clients,
            seq_length=100,
            num_channels=14,
            heterogeneity_mode=getattr(args, 'heterogeneity', 'uniform'),
            seed=args.seed
        )
        
        if train_dataset is None:
            print("⚠️  Industrial data unavailable, switching to CIFAR10...")
            args.dataset = 'cifar10'
            train_dataset, test_dataset = get_dataset(args.dataset)
            client_partitions = None
    else:
        train_dataset, test_dataset = get_dataset(args.dataset)
        client_partitions = None
    
    # 2. Partition Data (Non-IID)
    print(f"Partitioning data among {args.num_clients} clients (Alpha={args.alpha})...")
    
    # Use pre-partitioned client data for industrial dataset if available
    if client_partitions is not None and args.dataset in ['industrial', 'pumps_motors']:
        print("✅ Using pre-partitioned industrial data for clients")
        # Convert to indices for compatibility with existing code
        client_idcs = {}
        offset = 0
        for i, (X_c, y_c) in enumerate(client_partitions):
            client_idcs[i] = list(range(offset, offset + len(X_c)))
            offset += len(X_c)
    else:
        client_idcs = split_non_iid(train_dataset, args.num_clients, alpha=args.alpha)
    
    client_loaders = get_client_loaders(train_dataset, client_idcs, batch_size=args.batch_size)
    test_loader = get_test_loader(test_dataset, batch_size=args.batch_size)
    
    # Determine task type
    task = 'regression' if args.dataset in ['industrial', 'pumps_motors'] else 'classification'
    metric_name = 'MAE' if task == 'regression' else 'Accuracy'
    
    # 3. Initialize Model and Server
    global_model = get_model(args.dataset)
    server = Server(global_model, test_loader, device, task=task)
    
    # 4. Initialize Clients
    clients = [Client(i, loader, device, task=task) for i, loader in enumerate(client_loaders)]
    
    # Logs
    metrics = {"loss": [], "accuracy": []}
    
    # 5. Training Loop
    if args.centralized:
        print("Starting Centralized Training...")
        train_loader = DataLoader(train_dataset, batch_size=args.batch_size, shuffle=True)
        optimizer = torch.optim.SGD(global_model.parameters(), lr=args.lr, momentum=0.9)
        
        if task == 'regression':
            criterion = torch.nn.MSELoss()
        else:
            criterion = torch.nn.CrossEntropyLoss()
        
        for round_idx in range(args.rounds):
            print(f"--- Epoch {round_idx+1}/{args.rounds} ---")
            global_model.train()
            epoch_loss = 0
            for data, target in train_loader:
                data, target = data.to(device), target.to(device)
                if task == 'regression':
                    target = target.float()
                optimizer.zero_grad()
                output = global_model(data)
                loss = criterion(output, target)
                loss.backward()
                optimizer.step()
                epoch_loss += loss.item()
            
            # Evaluation
            test_loss, metric = server.evaluate()
            print(f"Epoch {round_idx+1} Result: Test Loss {test_loss:.4f}, {metric_name} {metric:.2f}")
            metrics["loss"].append(test_loss)
            metrics["accuracy"].append(metric)
            
    else:
        print(f"Starting Federated Learning for {args.rounds} rounds...")
        for round_idx in range(args.rounds):
            print(f"--- Round {round_idx+1}/{args.rounds} ---")
            
            # Select clients
            m = max(int(args.frac * args.num_clients), 1)
            selected_clients_idx = np.random.choice(range(args.num_clients), m, replace=False)
            
            local_weights = []
            local_sizes = []
            local_losses = []
            
            # Broadcast global weights
            global_weights = server.global_model.state_dict()
            
            for client_idx in selected_clients_idx:
                client = clients[client_idx]
                # Load global weights to client
                client_model = copy.deepcopy(server.global_model) 
                # Optimization: In real FL, we send weights. Here we just copy the model architecture & load weights.
                client_model.load_state_dict(global_weights)
                
                # Local Training
                w, loss = client.train(client_model, epochs=args.local_epochs, lr=args.lr)
                
                local_weights.append(w)
                local_sizes.append(client.get_dataset_size())
                local_losses.append(loss)
                
            # Aggregation
            server.aggregate(local_weights, local_sizes)
            
            # Evaluation
            test_loss, metric = server.evaluate()
            print(f"Round {round_idx+1} Result: Test Loss {test_loss:.4f}, {metric_name} {metric:.2f}")
            
            metrics["loss"].append(test_loss)
            metrics["accuracy"].append(metric)

    # Save metrics
    with open("fl_metrics.json", "w") as f:
        json.dump(metrics, f)
    print("Simulation complete. Metrics saved to fl_metrics.json.")

if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument('--dataset', type=str, default='cifar10', 
                       help="Dataset: 'cifar10', 'mnist', 'industrial', or 'pumps_motors'")
    parser.add_argument('--centralized', action='store_true', help="Run centralized training baseline")
    parser.add_argument('--num_clients', type=int, default=10, help="Number of clients")
    parser.add_argument('--frac', type=float, default=0.5, help="Fraction of clients selected per round")
    parser.add_argument('--rounds', type=int, default=10, help="Number of communication rounds")
    parser.add_argument('--local_epochs', type=int, default=1, help="Number of local epochs")
    parser.add_argument('--batch_size', type=int, default=32, help="Batch size")
    parser.add_argument('--lr', type=float, default=0.01, help="Learning rate")
    parser.add_argument('--alpha', type=float, default=0.5, help="Dirichlet concentration parameter (Non-IID)")
    parser.add_argument('--heterogeneity', type=str, default='uniform',
                       choices=['uniform', 'non_iid_mild', 'non_iid_hard'],
                       help="Data heterogeneity mode for industrial dataset")
    parser.add_argument('--seed', type=int, default=42, help="Random seed")
    parser.add_argument('--use_cuda', action='store_true', help="Use CUDA if available")
    
    args = parser.parse_args()
    main(args)
